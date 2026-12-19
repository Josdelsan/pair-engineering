import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSettings, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import { TextInput } from "@getpaseo/plugin/client/ui";
import { settings, type Preferences } from "../shared/api";

export function PreferencesScreen({ theme, host }: PluginSurfaceProps) {
  const state = useSettings(settings);
  const c = theme.colors;
  const [edit, setEdit] = useState<{ values: Preferences; revision: string }>();
  const [saved, setSaved] = useState(false);
  if (state.status !== "ready")
    return (
      <Text style={{ color: c.foreground }}>{state.status === "loading" ? "Cargando…" : state.error}</Text>
    );
  const form = edit ?? state;
  const change = (patch: Partial<Preferences>) => {
    setSaved(false);
    setEdit({ revision: form.revision, values: { ...form.values, ...patch } });
  };
  const valid = settings.schema.safeParse(form.values);
  const field = {
    borderWidth: 1,
    borderColor: c.border,
    color: c.foreground,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  };
  return (
    <ScrollView
      style={{ backgroundColor: c.surface0 }}
      contentContainerStyle={{ padding: 18, gap: 12, maxWidth: 700 }}
    >
      <Text style={{ fontWeight: "600", color: c.foreground, fontSize: 18 }}>Orquestador · {host.label}</Text>
      <Text style={{ color: c.foregroundMuted }}>
        El tablero y los envíos funcionan localmente. Al activar la IA, las consultas abiertas envían tu
        pregunta, reglas y fragmentos filtrados de hasta 40 trabajos de todos los proyectos de este host al
        proveedor. El filtrado no garantiza anonimato.
      </Text>
      <Text style={{ color: c.foregroundMuted }}>
        Usa solo un proveedor de confianza. Es una sesión real de Paseo. Las reglas orientan la respuesta y no
        aíslan al proveedor. Cambiar ajustes inicia una sesión nueva en la siguiente consulta.
      </Text>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: form.values.enabled }}
        onPress={() => change({ enabled: !form.values.enabled, summaries: false })}
      >
        <Text style={{ color: c.accent, fontWeight: "600", paddingVertical: 8 }}>
          Consultas con IA · {form.values.enabled ? "Activadas" : "Desactivadas"}
        </Text>
      </Pressable>
      {form.values.enabled && (
        <>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: form.values.summaries }}
            onPress={() => change({ summaries: !form.values.summaries })}
          >
            <Text style={{ color: c.accent, fontWeight: "600", paddingVertical: 8 }}>
              Resúmenes automáticos · {form.values.summaries ? "Activados" : "Desactivados"}
            </Text>
          </Pressable>
          <Text style={{ color: c.foregroundMuted }}>
            Usa el mismo proveedor en sesiones de fondo separadas por proyecto. Con el tablero, panel o pie de
            chat abierto, procesa avances nuevos cada tres minutos por proyecto. Puede consumir cuota.
          </Text>
        </>
      )}
      <Text style={{ color: c.foreground }}>Proveedor/modelo de Paseo</Text>
      <TextInput
        accessibilityLabel="Proveedor y modelo"
        autoCapitalize="none"
        autoCorrect={false}
        style={field}
        value={form.values.provider}
        onChangeText={(provider) => change({ provider })}
      />
      <Text style={{ color: c.foreground }}>Reglas personalizadas</Text>
      <TextInput
        accessibilityLabel="Reglas personalizadas"
        style={[field, { minHeight: 130, textAlignVertical: "top" }]}
        multiline
        maxLength={4000}
        value={form.values.rules}
        placeholder="Prioriza bloqueos. Indica qué tengo que decidir y enlaza la evidencia."
        placeholderTextColor={c.foregroundMuted}
        onChangeText={(rules) => change({ rules })}
      />
      <Text style={{ color: c.foregroundMuted }}>
        La especificación, el diseño, los permisos y el paso a producción quedan en manos de la persona. Las
        reglas no cambian los destinos ni autorizan acciones.
      </Text>
      {!valid.success && (
        <Text style={{ color: c.statusDanger }}>Usa proveedor/modelo, por ejemplo codex/gpt-6.3-astra.</Text>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <Pressable
          accessibilityRole="button"
          disabled={!valid.success || state.saving || !edit}
          onPress={async () => {
            if (await state.save(form.values, form.revision)) {
              setSaved(true);
              setEdit(undefined);
            }
          }}
        >
          <Text
            style={{ padding: 10, borderRadius: 9, backgroundColor: c.accent, color: c.accentForeground }}
          >
            {state.saving ? "Guardando…" : "Guardar"}
          </Text>
        </Pressable>
        {edit && (
          <Pressable
            onPress={() => {
              setEdit(undefined);
              void state.reload();
            }}
          >
            <Text style={{ color: c.foreground }}>Descartar</Text>
          </Pressable>
        )}
        {saved && <Text style={{ color: c.statusSuccess }}>Guardado</Text>}
      </View>
      {!!state.saveError && <Text style={{ color: c.statusDanger }}>{state.saveError}</Text>}
    </ScrollView>
  );
}
