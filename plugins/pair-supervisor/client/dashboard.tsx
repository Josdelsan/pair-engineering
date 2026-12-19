import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import {
  useRpc,
  type PluginChatFooterItemProps,
  type PluginScreenProps,
  type PluginWorkspacePanelProps,
} from "@getpaseo/plugin/client";
import { Icon } from "@getpaseo/plugin/client/ui";
import { checkRequest, stages, type Card, type Member } from "../shared/api";
import { Composer, Thread, useBoard, type Surface } from "./chat";

function age(at: string) {
  const mins = Math.max(0, Math.floor((Date.now() - Date.parse(at)) / 60000));
  return !Number.isFinite(mins)
    ? "sin fecha"
    : mins === 0
      ? "ahora"
      : mins < 60
        ? "hace " + mins + " min"
        : "hace " + Math.floor(mins / 60) + " h";
}
function Action({ label, run, color }: { label: string; run: () => void; color: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={run} hitSlop={3} style={{ paddingVertical: 7 }}>
      <Text style={{ fontWeight: "500", fontSize: 13, color }}>{label}</Text>
    </Pressable>
  );
}
function Request({
  surface,
  agent,
  id,
  title,
}: {
  surface: Surface;
  agent: Member;
  id: string;
  title: string;
}) {
  const validate = useRpc(checkRequest);
  const [notice, setNotice] = useState("");
  async function open() {
    try {
      if (surface.offline || !surface.navigation)
        return setNotice("Abre el agente desde Paseo para comprobar la solicitud.");
      if (!(await validate({ id: agent.id, workspace: agent.workspace, request: id })))
        return setNotice("La solicitud ya no está vigente.");
      surface.navigation.openAgent({ agentId: agent.id });
    } catch {
      setNotice("No se pudo confirmar la solicitud. No se ha respondido.");
    }
  }
  return (
    <View>
      <Action
        label={agent.title + " · " + title + " ↗"}
        run={() => void open()}
        color={surface.theme.colors.statusWarning}
      />
      {!!notice && <Text style={{ color: surface.theme.colors.foregroundMuted }}>{notice}</Text>}
    </View>
  );
}
function Ticket({ card, surface }: { card: Card; surface: Surface }) {
  const { root, children, history, stage } = card;
  const {
    theme: { colors: c },
    navigation,
  } = surface;
  const [expanded, expand] = useState(false);
  const [reply, setReply] = useState<Member>();
  const members = [root, ...children];
  const recipient = members.find((a) => a.id === reply?.id && a.workspace === reply.workspace);
  const requests = members.flatMap((a) =>
    a.requests.map((r) => <Request key={a.id + r.id} surface={surface} agent={a} {...r} />),
  );
  const last = history[0];
  return (
    <View
      style={{
        gap: 6,
        borderRadius: 12,
        borderColor: c.border,
        borderWidth: 1,
        padding: 12,
        backgroundColor: c.surface0,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Text numberOfLines={1} style={{ flex: 1, fontSize: 12, color: c.foregroundMuted }}>
          {card.project}
        </Text>
        <Icon name="Clock" color={c.foregroundMuted} size={12} />
        <Text style={{ fontSize: 12, color: c.foregroundMuted }}>{age(last?.at || card.updated)}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => expand(!expanded)}
        style={{ flexDirection: "row", gap: 4 }}
      >
        <Text style={{ flex: 1, fontSize: 16, fontWeight: "600", color: c.foreground }}>{root.title}</Text>
        <Icon name={expanded ? "ChevronUp" : "ChevronDown"} size={16} color={c.foregroundMuted} />
      </Pressable>
      {card.stale && <Text style={{ color: c.statusWarning }}>Último dato conocido · sin confirmar</Text>}
      {last && (
        <Text
          selectable
          numberOfLines={expanded ? undefined : 4}
          style={{ fontSize: 14, lineHeight: 20, color: c.foreground }}
        >
          {card.summary ? "IA · " + card.summary : last.text}
        </Text>
      )}
      {requests.length ? (
        requests
      ) : (
        <Text
          style={{
            fontSize: 13,
            lineHeight: 18,
            color: stage === "Atención" ? c.statusWarning : c.foregroundMuted,
          }}
        >
          {card.reason}
        </Text>
      )}
      {!!children.length && (
        <Text style={{ fontSize: 12, color: c.foregroundMuted }}>
          {children.length} subagentes · {members.filter((m) => m.running).length} en curso
        </Text>
      )}
      {expanded && (
        <View style={{ gap: 7 }}>
          <Text selectable style={{ fontSize: 12, color: c.foregroundMuted }}>
            {card.space} · {card.branch} · {root.provider} · Inicio {new Date(card.created).toLocaleString()}
          </Text>
          {history.slice(card.summary ? 0 : 1).map((point) => (
            <Text selectable key={point.at} style={{ color: c.foregroundMuted, fontSize: 13 }}>
              {age(point.at)} · {point.text}
            </Text>
          ))}
          {children.map((a) => (
            <Action
              key={a.id}
              label={a.title + " · " + a.status + " ↗"}
              color={c.accent}
              run={() => navigation?.openAgent({ agentId: a.id })}
            />
          ))}
        </View>
      )}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          gap: 6,
          borderTopWidth: 1,
          borderColor: c.border,
          flexWrap: "wrap",
        }}
      >
        <Action
          label={reply ? "Cerrar respuesta" : "Responder"}
          color={c.foreground}
          run={() => setReply(reply ? undefined : root)}
        />
        {navigation && (
          <Action
            label="Abrir en Paseo ↗"
            color={c.foregroundMuted}
            run={() => navigation.openAgent({ agentId: root.id })}
          />
        )}
      </View>
      {reply && members.length > 1 && (
        <View style={{ gap: 3 }}>
          {members.map((a) => (
            <Action
              key={a.id}
              label={(recipient?.id === a.id ? "✓ " : "") + a.title + " · " + a.id.slice(0, 6)}
              color={recipient?.id === a.id ? c.accent : c.foregroundMuted}
              run={() => setReply(a)}
            />
          ))}
        </View>
      )}
      {reply &&
        (recipient ? (
          <Composer surface={surface} agent={recipient} />
        ) : (
          <Text style={{ color: c.statusWarning }}>
            El destino cambió. El borrador sigue guardado en este dispositivo.
          </Text>
        ))}
    </View>
  );
}

function Lane({ items, title, surface }: { items: Card[]; title: string; surface: Surface }) {
  const c = surface.theme.colors;
  return (
    <View style={{ gap: 9, paddingBottom: 16 }}>
      <Text
        style={{
          color: title === "Atención" ? c.statusWarning : c.foreground,
          fontSize: 14,
          fontWeight: "600",
          paddingVertical: 5,
        }}
      >
        {title} {items.length}
      </Text>
      {items.map((card) => (
        <Ticket key={card.root.id} card={card} surface={surface} />
      ))}
    </View>
  );
}
export function Dashboard(props: PluginScreenProps) {
  const {
    host,
    theme: { colors: c },
  } = props;
  const query = useBoard(host.id);
  const [width, setWidth] = useState(0);
  const [project, setProject] = useState("");
  const [only, setOnly] = useState(false);
  const [chat, setChat] = useState(false);
  const data = query.data;
  if (!data)
    return (
      <Text style={{ color: c.foreground, padding: 18 }}>
        {query.isError ? "No se pudo leer Paseo. Reintentando…" : "Leyendo trabajos…"}
      </Text>
    );
  const surface = { ...props, data, offline: query.isError };
  const compact = props.layout.compact || width < 760;
  const side = width >= 1100 && !compact;
  const projects = new Map(data.cards.map((card) => [card.projectId, card.project]));
  const filtered = data.cards.filter(
    (card) => (!project || card.projectId === project) && (!only || card.stage === "Atención"),
  );
  const lanes = stages
    .map((title) => ({ title, items: filtered.filter((c) => c.stage === title) }))
    .filter((l) => l.items.length);
  const board = (
    <View style={{ flex: 1, gap: 10, padding: 12 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, flexShrink: 0 }}
        contentContainerStyle={{ gap: 14 }}
      >
        {[["", "Todos"], ...projects].map(([id, name]) => (
          <Action
            key={id}
            label={name}
            color={project === id ? c.accent : c.foregroundMuted}
            run={() => setProject(id)}
          />
        ))}
      </ScrollView>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
        <Text style={{ color: c.foreground, fontWeight: "600" }}>{filtered.length} trabajos</Text>
        <Action label={only ? "Ver todos" : "Solo atención"} color={c.accent} run={() => setOnly(!only)} />
        <Pressable
          accessibilityLabel="Actualizar tablero"
          accessibilityRole="button"
          onPress={() => void query.refetch()}
          style={{ marginLeft: "auto", padding: 6 }}
        >
          <Icon name="RefreshCw" size={16} color={c.foregroundMuted} />
        </Pressable>
      </View>
      {query.isError && (
        <Text style={{ color: c.statusDanger }}>
          Sin conexión · última lectura {age(new Date(data.fetchedAt).toISOString())}. Envíos desactivados.
        </Text>
      )}
      {data.summaryWarning && (
        <Text style={{ color: c.statusWarning }}>
          Resumen de IA no disponible para algunos avances. Se muestran extractos locales.
        </Text>
      )}
      {!filtered.length && (
        <Text style={{ color: c.foregroundMuted }}>
          {only
            ? "No hay solicitudes pendientes en esta selección."
            : "No hay chats activos en esta selección."}
        </Text>
      )}
      {compact ? (
        <ScrollView keyboardShouldPersistTaps="handled">
          {lanes.map((l) => (
            <Lane key={l.title} {...l} surface={surface} />
          ))}
        </ScrollView>
      ) : (
        <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12 }}>
          {lanes.map((l) => (
            <ScrollView
              key={l.title}
              keyboardShouldPersistTaps="handled"
              style={{ width: Math.max(266, Math.min(350, (width - (side ? 350 : 0) - 64) / 4)) }}
            >
              <Lane {...l} surface={surface} />
            </ScrollView>
          ))}
        </ScrollView>
      )}
    </View>
  );
  return (
    <View
      style={{ flex: 1, backgroundColor: c.surface1 }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {!side && (
        <View
          style={{
            paddingHorizontal: 14,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ color: c.foregroundMuted }}>{host.label}</Text>
          <Action
            label={chat ? "Volver al tablero" : "Orquestador"}
            color={c.accent}
            run={() => setChat(!chat)}
          />
        </View>
      )}
      <View style={{ flex: 1, flexDirection: "row" }}>
        {(side || !chat) && board}
        {(side || chat) && (
          <View style={side ? { width: 340, borderLeftWidth: 1, borderColor: c.border } : { flex: 1 }}>
            <Thread surface={surface} />
          </View>
        )}
      </View>
    </View>
  );
}
export function Panel(props: PluginWorkspacePanelProps) {
  const query = useBoard(props.host.id);
  return (
    <View style={{ flex: 1, backgroundColor: props.theme.colors.surface0 }}>
      <View style={{ paddingHorizontal: 12 }}>
        <Action
          label="Ampliar al tablero ↗"
          run={() => props.openScreen({ screenId: "work" })}
          color={props.theme.colors.accent}
        />
      </View>
      {query.data ? (
        <Thread surface={{ ...props, data: query.data, offline: query.isError }} />
      ) : (
        <Text style={{ color: props.theme.colors.foreground }}>
          {query.isError ? "No se pudo conectar" : "Cargando…"}
        </Text>
      )}
    </View>
  );
}
export function Footer(props: PluginChatFooterItemProps) {
  const query = useBoard(props.host.id);
  const [expanded, setExpanded] = useState(false);
  const card = query.data?.cards.find((c) => c.root.id === props.agentId);
  if (!card) return null;
  const c = props.theme.colors;
  return (
    <View style={{ padding: 12, borderRadius: 12, backgroundColor: c.surface1, gap: 5 }}>
      <Text style={{ fontSize: 13, fontWeight: "600", color: c.foreground }}>
        {card.stage} ·{" "}
        {card.stale || query.isError ? "Sin confirmar" : age(card.history[0]?.at || card.updated)}
      </Text>
      <Text selectable numberOfLines={expanded ? undefined : 3} style={{ color: c.foreground }}>
        {card.summary ? "IA · " + card.summary : card.history[0]?.text || card.reason}
      </Text>
      {expanded &&
        card.history.slice(card.summary ? 0 : 1).map((h) => (
          <Text key={h.at} selectable style={{ color: c.foregroundMuted }}>
            {age(h.at)} · {h.text}
          </Text>
        ))}
      <View style={{ flexDirection: "row", gap: 16 }}>
        <Action
          label={expanded ? "Ver menos" : "Ver hitos"}
          color={c.foregroundMuted}
          run={() => setExpanded(!expanded)}
        />
        <Action label="Trabajos ↗" color={c.accent} run={() => props.openScreen({ screenId: "work" })} />
      </View>
    </View>
  );
}
