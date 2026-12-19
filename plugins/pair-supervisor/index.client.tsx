import type { PluginClientContext, PluginSidebarItemProps } from "@getpaseo/plugin/client";
import { SidebarRow } from "@getpaseo/plugin/client/ui";
import { Dashboard, Footer, Panel } from "./client/dashboard";
import { PreferencesScreen } from "./client/preferences";

function Entry({ currentScreen, openScreen }: PluginSidebarItemProps) {
  return (
    <SidebarRow
      icon="Columns3"
      active={currentScreen?.screenId === "work"}
      onPress={() => openScreen({ screenId: "work" })}
    />
  );
}
export default function contribute(client: PluginClientContext) {
  const remove = [
    client.addScreen({ id: "work", title: "Trabajos", Component: Dashboard }),
    client.addSidebarHeaderItem({ id: "work", title: "Trabajos", Component: Entry }),
    client.addWorkspacePanel({
      id: "assistant",
      title: "Orquestador",
      icon: "MessagesSquare",
      locations: ["explorer"],
      minWidth: 310,
      Component: Panel,
    }),
    client.addChatFooterItem({ id: "progress", Component: Footer }),
    client.addSettingsScreen({
      id: "supervisor",
      title: "Supervisor",
      icon: "SlidersHorizontal",
      Component: PreferencesScreen,
    }),
  ];
  return () => remove.reverse().forEach((fn) => fn());
}
