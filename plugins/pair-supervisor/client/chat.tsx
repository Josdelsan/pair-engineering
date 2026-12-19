import { useState, useRef } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRpc, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import { Icon, TextInput } from "@getpaseo/plugin/client/ui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { RpcOutput } from "@getpaseo/plugin";
import { route } from "../shared/route";
import { board, instruction, type Member, type Target } from "../shared/api";

export type Data = RpcOutput<typeof board>;
export type Surface = PluginSurfaceProps & { data: Data; offline: boolean };
export const keyFor = (host: string) => ["pair-supervisor", host, "board"];
export function useBoard(host: string) {
  const read = useRpc(board);
  return useQuery({
    queryKey: keyFor(host),
    queryFn: () => read({}),
    retry: false,
    staleTime: 4000,
    refetchInterval: (query) => (query.state.data?.busy ? 2500 : 15000),
  });
}

const newKey = () => "msg-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
type Draft = {
  expected?: Target;
  label?: string;
  text: string;
  key: string;
  waiting?: boolean;
  notice?: string;
  choices?: Target[];
};
export function Composer({ surface, agent }: { surface: Surface; agent?: Member }) {
  const { data, theme, host, offline, navigation } = surface;
  const colors = theme.colors;
  const rpc = useRpc(instruction);
  const client = useQueryClient();
  // Shared between the Explorer and full screen, but never across hosts or agents.
  const key = ["pair-supervisor", host.id, "draft", agent?.workspace ?? "", agent?.id ?? "global"];
  const { data: draft } = useQuery<Draft>({
    queryKey: key,
    enabled: false,
    initialData: () => ({ text: "", key: newKey() }),
    gcTime: Infinity,
  });
  const update = (value: Draft) => client.setQueryData(key, value);
  const blocked = offline || draft.waiting || !draft.text.trim() || !!agent?.requests.length;
  function edit(text: string) {
    const order = agent ? null : route(text.trim(), data.cards);
    const match = order?.candidates.length === 1 ? order.candidates[0] : undefined;
    // Keep a resolved recipient across polls and dictation updates until the address is edited.
    const address = (value: string) => value.trim().split(/\s+que\s+/i)[0];
    const keep = draft.expected && order && address(text) === address(draft.text);
    update({
      text,
      key: newKey(),
      expected: keep
        ? draft.expected
        : match
          ? { id: match.root.id, workspace: match.root.workspace }
          : undefined,
      label: keep ? draft.label : match ? match.project + " · " + match.root.title : undefined,
    });
  }
  async function send(choice?: Target) {
    if (blocked || client.getQueryData<Draft>(key)?.waiting) return;
    const target = choice ?? agent;
    const text = choice ? (route(draft.text.trim(), data.cards)?.body ?? "") : draft.text;
    update({ ...draft, waiting: true, notice: "Enviando…" });
    try {
      const result = await rpc({
        text,
        host: data.host,
        expected: target ? undefined : draft.expected,
        key: draft.key,
        target: target ? { id: target.id, workspace: target.workspace } : undefined,
      });
      update(
        result.accepted
          ? { text: "", key: newKey(), notice: agent ? result.message : undefined }
          : { ...draft, waiting: false, notice: result.message, choices: result.choices },
      );
    } catch {
      update({
        ...draft,
        waiting: false,
        notice: "Entrega sin confirmar. Revisa el chat original antes de repetir.",
      });
    }
    void client.invalidateQueries({ queryKey: keyFor(host.id) });
  }
  return (
    <View style={{ gap: 6 }}>
      {draft.notice && (
        <Text accessibilityLiveRegion="polite" style={{ fontSize: 12, color: colors.foregroundMuted }}>
          {draft.notice}
        </Text>
      )}
      {draft.choices?.map((choice) => {
        const card = data.cards.find((c) => c.root.id === choice.id && c.root.workspace === choice.workspace);
        return (
          card && (
            <Pressable key={choice.id} disabled={blocked} onPress={() => void send(choice)}>
              <Text style={{ color: colors.accent, paddingVertical: 6 }}>
                Enviar a {card.project} · {card.space} · {card.root.title} ({choice.id.slice(0, 6)})
              </Text>
            </Pressable>
          )
        );
      })}
      <View
        style={{
          backgroundColor: colors.surface1,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 16,
          padding: 10,
          gap: 6,
        }}
      >
        <TextInput
          accessibilityLabel={"Mensaje para " + (agent?.title ?? "el orquestador")}
          multiline
          maxLength={8000}
          editable={!draft.waiting}
          value={draft.text}
          onChangeText={edit}
          placeholder={agent ? "Escribe una indicación…" : "Pregunta o escribe «Dile al de… que…»"}
          placeholderTextColor={colors.foregroundMuted}
          style={{
            color: colors.foreground,
            fontSize: surface.layout.compact ? 16 : 14,
            minHeight: 52,
            maxHeight: 145,
            textAlignVertical: "top",
            padding: 2,
          }}
        />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={{ color: colors.foregroundMuted, flex: 1, fontSize: 12 }}>
            {agent
              ? agent.provider + " · " + agent.title
              : draft.label
                ? "Para " + draft.label
                : "Orquestador · " + host.label}
          </Text>
          {agent && navigation && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir el chat original para dictar con Paseo"
              onPress={() => navigation.openAgent({ agentId: agent.id })}
              style={{ padding: 8 }}
            >
              <Icon name="Mic" size={17} color={colors.foregroundMuted} />
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Enviar"
            disabled={blocked}
            onPress={() => void send()}
            style={{
              backgroundColor: blocked ? colors.border : colors.foreground,
              borderRadius: 22,
              padding: surface.layout.compact ? 12 : 7,
            }}
          >
            <Icon name="ArrowUp" size={18} color={colors.surface0} />
          </Pressable>
        </View>
      </View>
      {agent && navigation && (
        <Text style={{ fontSize: 11, color: colors.foregroundMuted }}>
          El micrófono abre el chat de Paseo. El borrador queda aquí.
        </Text>
      )}
    </View>
  );
}

export function Thread({ surface }: { surface: Surface }) {
  const {
    theme: { colors: c },
    data,
  } = surface;
  const ref = useRef<ScrollView>(null);
  const [nearEnd, setNearEnd] = useState(true);
  return (
    <View style={{ flex: 1, padding: 12, gap: 10, backgroundColor: c.surface0 }}>
      <Text style={{ fontWeight: "600", fontSize: 16, color: c.foreground }}>Orquestador</Text>
      <Text style={{ fontSize: 12, color: c.foregroundMuted }}>
        {surface.offline
          ? "Sin conexión · datos anteriores"
          : data.enabled
            ? "Consultas con IA · " + surface.host.label
            : "Modo local · " + surface.host.label}
      </Text>
      <ScrollView
        ref={ref}
        style={{ flex: 1 }}
        contentContainerStyle={{ gap: 14 }}
        keyboardShouldPersistTaps="handled"
        onScroll={({ nativeEvent: e }) =>
          setNearEnd(e.contentSize.height - e.contentOffset.y - e.layoutMeasurement.height < 60)
        }
        onContentSizeChange={() => {
          if (nearEnd) ref.current?.scrollToEnd({ animated: false });
        }}
      >
        {!data.messages.length && (
          <Text selectable style={{ color: c.foreground, lineHeight: 21 }}>
            Escribe «pendientes» para saber qué revisar. Para enviar una indicación a un único trabajo,
            escribe «Dile al de Hackbox que pruebe ahora». Si hay varios destinos podrás elegir.
          </Text>
        )}
        {data.messages.map((m, i) => (
          <View
            key={i}
            style={{
              backgroundColor: m.role === "user" ? c.surface1 : c.surface0,
              padding: 8,
              borderRadius: 12,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: c.foregroundMuted, marginBottom: 5 }}>
              {m.role === "user" ? "Tú" : "Orquestador"}
            </Text>
            <Text selectable style={{ color: c.foreground, lineHeight: 20 }}>
              {m.text}
            </Text>
          </View>
        ))}
        {data.busy && <Text style={{ color: c.foregroundMuted }}>Consultando al proveedor…</Text>}
      </ScrollView>
      <Composer surface={surface} />
    </View>
  );
}
