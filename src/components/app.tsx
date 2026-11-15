import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import type { ScreenId } from "../lib/types";
import { AppointmentsScreen } from "./screens/appointments/appointments-screen";
import { BillingScreen } from "./screens/billing/billing-screen";
import { ConnectionsScreen } from "./screens/connections/connections-screen";
import { HomeScreen } from "./screens/home/home-screen";
import { MedicationsScreen } from "./screens/medications/medications-screen";
import { MoreScreen } from "./screens/more-screen";
import { NotificationsScreen } from "./screens/notifications-screen";
import { RecordsScreen } from "./screens/records/records-screen";
import { SettingsScreen } from "./screens/settings-screen";
import { AppShell } from "./shell/app-shell";
import { ToastProvider } from "./ui/toast";

const screens: Record<ScreenId, () => React.ReactNode> = {
  home: () => <HomeScreen />,
  medications: () => <MedicationsScreen />,
  records: () => <RecordsScreen />,
  appointments: () => <AppointmentsScreen />,
  billing: () => <BillingScreen />,
  connections: () => <ConnectionsScreen />,
  notifications: () => <NotificationsScreen />,
  settings: () => <SettingsScreen />,
  more: () => <MoreScreen />,
};

const screenFromPath = (path: string) =>
  (path.replace(/^\/|\/$/g, "") || "home") as ScreenId;

/**
 * One island persists across Astro's client-side navigations. It re-renders synchronously on
 * `astro:after-swap` so the view transition captures the new screen, not an empty frame.
 */
export default function App({ screen: initialScreen }: { screen: ScreenId }) {
  const [screen, setScreen] = useState(initialScreen);

  useEffect(() => {
    const onSwap = () =>
      flushSync(() => setScreen(screenFromPath(window.location.pathname)));
    document.addEventListener("astro:after-swap", onSwap);
    return () => document.removeEventListener("astro:after-swap", onSwap);
  }, []);

  return (
    <ToastProvider>
      <AppShell screen={screen}>{(screens[screen] ?? screens.home)()}</AppShell>
    </ToastProvider>
  );
}
