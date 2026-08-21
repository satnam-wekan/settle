import { Stack } from 'expo-router';
import posthog from 'posthog-react-native'

export default function AddTabLayout() {
posthog.capture('fn_addtablayout')
  return <Stack screenOptions={{ headerShown: false }} />;
}
