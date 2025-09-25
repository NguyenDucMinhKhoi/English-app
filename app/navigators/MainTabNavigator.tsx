import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"

import { HomeScreen } from "@/screens/HomeScreen"
import { ProfileScreen } from "@/screens/ProfileScreen"

export type MainTabParamList = { Home: undefined; Profile: undefined }
const Tab = createBottomTabNavigator<MainTabParamList>()

export function MainTabNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarLabelStyle: { fontSize: 12 } }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: "Học" }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: "Hồ sơ" }} />
    </Tab.Navigator>
  )
}
