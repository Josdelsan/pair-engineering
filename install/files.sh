# Shared filesystem operations. No agent paths, command lists or native formats.
die() { printf 'pair-engineering: %s\n' "$*" >&2; exit 1; }
exists() { [ -e "$1" ] || [ -L "$1" ]; }

validate_skill() {
  awk -v expected="$2" '
    { sub(/\r$/, "") }
    NR == 1 { if ($0 != "---") exit 1; next }
    $0 == "---" {
      if (name != expected || description == "") exit 1
      closed = 1; exit
    }
    /^name:/ {
      name = $0; sub(/^name:[ \t]*/, "", name); sub(/[ \t]+$/, "", name)
      gsub(/^["\047]|["\047]$/, "", name)
    }
    /^description:[ \t]+[^ \t]/ { description = $0 }
    END { if (!closed) exit 1 }
  ' "$1"
}

check_skill() {
  [[ "$2" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || die "Invalid skill name: $2"
  validate_skill "$1/SKILL.md" "$2" || die "Invalid skill metadata: $2"
}

# Called by each agent's planner. The procedure and resources stay in the checkout.
plan_skill_links() {
  local path name
  for path in "$ROOT"/skills/*; do
    [ -f "$path/SKILL.md" ] || continue
    name="${path##*/}"
    check_skill "$path" "$name"
    printf 'L\t-\tskills/%s\t%s\n' "$name" "$path" >> "$work/manifest"
  done
  [ "$(wc -l < "$work/manifest")" -gt 1 ] || die 'No canonical skills found.'
}

# For agents that do not follow symlinked skills: install each skill file as a copy.
# Skills are flat directories; anything else is refused rather than half-installed.
plan_skill_copies() {
  local path name file rel
  for path in "$ROOT"/skills/*; do
    [ -f "$path/SKILL.md" ] || continue
    name="${path##*/}"
    check_skill "$path" "$name"
    mkdir -p "$work/skills/$name"
    for file in "$path"/*; do
      { [ -f "$file" ] && [ ! -L "$file" ]; } || die "Unsupported skill entry: $file"
      [[ "${file##*/}" =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$ ]] || die "Invalid skill file name: $file"
      rel="skills/$name/${file##*/}"
      cp "$file" "$work/$rel"
      printf 'F\t%s\t%s\t-\n' "$(cksum < "$work/$rel")" "$rel" >> "$work/manifest"
    done
  done
  [ "$(wc -l < "$work/manifest")" -gt 1 ] || die 'No canonical skills found.'
}

# Remove the directories a copied skill leaves behind, never the skills directory itself.
prune_skill_dirs() {
  local dir="$config/${1%/*}"
  case "$1" in skills/*/*) ;; *) return 0 ;; esac
  while [ "$dir" != "$config/skills" ]; do
    rmdir "$dir" 2>/dev/null || return 0
    dir="${dir%/*}"
  done
}

# A file transaction. The agent supplies its destination and planning function.
# Rule helpers and the planner share only this subshell's transaction locals.
manage_agent() (
  local agent="$1" config="$2" instruction_name="$3" planner="$4"
  local state="$config/.pair-engineering" instructions="$config/$instruction_name"
  local work kind sum rel target path name file start finish
  local created=0 separator=0 had_block=0
  case "$ROOT$config" in *$'\n'*|*$'\t'*) die 'Paths containing tabs or newlines are not supported.' ;; esac
  [ ! -L "$state" ] || die "Refusing symlinked state: $state"
  if [ "$ACTION" = uninstall ] && [ ! -e "$state" ]; then
    printf '%s: nothing installed by this installer.\n' "$agent"; return
  fi
  if [ -e "$state" ]; then
    [ -f "$state/manifest" ] && [ ! -L "$state/manifest" ] || die "Unrecognized state: $state"
    [ "$(head -n 1 "$state/manifest")" = '# pair-engineering v1' ] || die "Unrecognized state: $state"
    for name in block created separator; do
      [ -f "$state/$name" ] && [ ! -L "$state/$name" ] || die "Incomplete state: $state"
    done
    created="$(cat "$state/created")"; separator="$(cat "$state/separator")"
    case "$created:$separator" in 0:0|0:1|1:0|1:1) ;; *) die "Invalid state: $state" ;; esac
  fi
  work="$(mktemp -d "${TMPDIR:-/tmp}/pair-install.XXXXXX")"
  trap 'rm -rf -- "$work"' EXIT
  prepare_instructions

  # Preflight every old entry before modifying any file.
  if [ -f "$state/manifest" ]; then
    while IFS=$'\t' read -r kind sum rel target; do
      [ "$kind" != '# pair-engineering v1' ] || continue
      case "$rel" in
        skills/*/*)
          name="${rel#skills/}"; file="${name#*/}"; name="${name%%/*}"
          [[ "$file" =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$ ]] || die "Invalid managed path: $rel" ;;
        skills/*) name="${rel#skills/}" ;;
        commands/*.md) name="${rel#commands/}"; name="${name%.md}" ;;
        *) die "Invalid managed path: $rel" ;;
      esac
      [[ "$name" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || die "Invalid managed path: $rel"
      case "$kind" in L|F) ;; *) die "Invalid manifest entry: $rel" ;; esac
      path="$config/$rel"
      if exists "$path"; then
        if [ "$kind" = L ]; then
          [ -L "$path" ] && [ "$(readlink "$path")" = "$target" ] || die "Managed link changed: $path"
        else
          [ -f "$path" ] && [ ! -L "$path" ] && [ "$(cksum < "$path")" = "$sum" ] || die "Managed file edited: $path"
        fi
      fi
    done < "$state/manifest"
  fi
  if [ "$ACTION" = uninstall ]; then
    write_instructions
    while IFS=$'\t' read -r kind sum rel target; do
      [ "$kind" = '# pair-engineering v1' ] || { rm -f -- "$config/$rel"; prune_skill_dirs "$rel"; }
    done < "$state/manifest"
    rm -f -- "$state/manifest" "$state/block" "$state/created" "$state/separator"
    rmdir "$state" 2>/dev/null || :
    printf '%s: uninstalled; unrelated content preserved.\n' "$agent"; return
  fi

  stage_rule_block
  printf '# pair-engineering v1\n' > "$work/manifest"
  "$planner"
  while IFS=$'\t' read -r kind sum rel target; do
    [ "$kind" != '# pair-engineering v1' ] || continue
    if exists "$config/$rel"; then
      [ -f "$state/manifest" ] && grep -Fq $'\t'"$rel"$'\t' "$state/manifest" || die "Destination already exists: $config/$rel"
    fi
  done < "$work/manifest"

  mkdir -p "$state"
  while IFS=$'\t' read -r kind sum rel target; do
    [ "$kind" != '# pair-engineering v1' ] || continue
    mkdir -p "$(dirname "$config/$rel")"
    if [ "$kind" = L ]; then
      if [ ! -L "$config/$rel" ] || [ "$(readlink "$config/$rel")" != "$target" ]; then
        rm -f -- "$config/$rel"; ln -s "$target" "$config/$rel"
      fi
    elif ! cmp -s "$work/$rel" "$config/$rel"; then
      cp "$work/$rel" "$config/$rel"
    fi
  done < "$work/manifest"
  if [ -f "$state/manifest" ]; then
    while IFS=$'\t' read -r kind sum rel target; do
      [ "$kind" != '# pair-engineering v1' ] || continue
      grep -Fq $'\t'"$rel"$'\t' "$work/manifest" || { rm -f -- "$config/$rel"; prune_skill_dirs "$rel"; }
    done < "$state/manifest"
  fi
  write_instructions
  printf '%s\n' "$created" > "$state/created"
  printf '%s\n' "$separator" > "$state/separator"
  cp "$work/block" "$state/block"; cp "$work/manifest" "$state/manifest"
  printf '%s: installed. Start a new session to load changes.\n' "$agent"
)
