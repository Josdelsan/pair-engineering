# Shared marked-block handling. Native instruction filenames belong to each agent.
BEGIN='<!-- BEGIN pair-engineering -->'
END='<!-- END pair-engineering -->'

# Helpers run inside manage_agent's subshell and use its transaction locals.
prepare_instructions() {
  local offsets
  [ ! -L "$instructions" ] || die "Refusing symlinked instructions: $instructions"
  [ ! -e "$instructions" ] || [ -f "$instructions" ] || die "Not a regular file: $instructions"
  : > "$work/prefix"; : > "$work/suffix"; : > "$work/old-block"
  if [ -f "$instructions" ]; then
    offsets="$(LC_ALL=C awk -v b="$BEGIN" -v e="$END" '
      { line=$0; sub(/\r$/, "", line) }
      line == b { start=offset; nb++ }
      line == e { finish=offset+length($0)+1; ne++ }
      { offset += length($0)+1 }
      END {
        if (!nb && !ne) print "-1 -1"
        else if (nb != 1 || ne != 1 || finish <= start) exit 1
        else print start+0, finish
      }' "$instructions")" || die "Malformed instruction markers: $instructions"
    read -r start finish <<< "$offsets"
    if [ "$start" -ge 0 ]; then
      had_block=1
      [ -f "$state/block" ] || die "Unowned instruction block: $instructions"
      dd if="$instructions" of="$work/prefix" bs=1 count="$start" 2>/dev/null
      dd if="$instructions" of="$work/old-block" bs=1 skip="$start" count="$((finish-start))" 2>/dev/null
      dd if="$instructions" of="$work/suffix" bs=1 skip="$finish" 2>/dev/null
      cmp -s "$work/old-block" "$state/block" || die "Managed instructions were edited: $instructions"
    else
      [ ! -f "$state/block" ] || [ ! -s "$instructions" ] || die "Managed instruction markers are missing: $instructions"
      cp "$instructions" "$work/prefix"
      separator=0
    fi
  else
    created=1
    separator=0
  fi
}

stage_rule_block() {
  local path
  printf '%s\n' "$BEGIN" > "$work/block"
  for path in "$ROOT"/rules/*.md; do
    [ -f "$path" ] || die 'No canonical rules found.'
    [ "$WITH_PASEO" -eq 1 ] || [ "${path##*/}" != paseo.md ] || continue
    cat "$path" >> "$work/block"; printf '\n\n' >> "$work/block"
  done
  printf '%s\n' "$END" >> "$work/block"
}

write_instructions() {
  # Preserve the original mode and every byte outside our marked block.
  if [ -f "$instructions" ]; then cp -p "$instructions" "$work/instructions"; else : > "$work/instructions"; fi
  if [ "$ACTION" = uninstall ]; then
    [ "$had_block" -eq 1 ] || return 0
    if [ "$separator" -eq 1 ] && [ -s "$work/prefix" ]; then
      start="$(wc -c < "$work/prefix")"
      dd if="$work/prefix" of="$work/trimmed" bs=1 count="$((start-1))" 2>/dev/null
      mv "$work/trimmed" "$work/prefix"
    fi
    cat "$work/prefix" "$work/suffix" > "$work/instructions"
    if [ "$created" -eq 1 ] && [ ! -s "$work/instructions" ]; then rm -f -- "$instructions"
    else mv "$work/instructions" "$instructions"; fi
  else
    if [ "$had_block" -eq 0 ] && [ -s "$work/prefix" ] && [ "$(tail -c 1 "$work/prefix" | wc -l)" -eq 0 ]; then
      printf '\n' >> "$work/prefix"; separator=1
    fi
    cat "$work/prefix" "$work/block" "$work/suffix" > "$work/instructions"
    if ! cmp -s "$work/instructions" "$instructions"; then mv "$work/instructions" "$instructions"; fi
  fi
}
