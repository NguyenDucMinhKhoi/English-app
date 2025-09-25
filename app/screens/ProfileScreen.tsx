import { Alert, Image, ImageStyle, View, ViewStyle, TextStyle } from "react-native"
import { useNavigation } from "@react-navigation/native"

import { Button } from "@/components/Button"
import { ListItem } from "@/components/ListItem"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { useAuth } from "@/context/AuthContext"
import { useAppTheme } from "@/theme/context"
import { ThemedStyle } from "@/theme/types"

const avatar = require("@assets/images/logo.png") // TODO: thay ảnh user sau

export function ProfileScreen() {
  const navigation = useNavigation<any>()
  const { themed } = useAppTheme()
  const { logout, authEmail } = useAuth()

  function confirmLogout() {
    Alert.alert("Đăng xuất", "Bạn chắc chắn muốn đăng xuất?", [
      { text: "Huỷ" },
      { text: "Đăng xuất", style: "destructive", onPress: () => logout() },
    ])
  }

  return (
    <Screen preset="scroll" safeAreaEdges={["top"]} contentContainerStyle={themed($container)}>
      {/* Header user info */}
      <View style={themed($header)}>
        <Image source={avatar} style={themed($avatar)} />
        <View style={themed($userInfo)}>
          <Text preset="heading">{authEmail || "Bạn Học Giỏi"}</Text>
          <Text size="sm">XP: 1200 • Streak: 3 🔥</Text>
        </View>
      </View>

      {/* Card thành tích */}
      <View style={themed($card)}>
        <Text preset="bold" style={themed($cardTitle)}>
          Thành tích
        </Text>
        <Text size="sm">• Hoàn thành Basics 1</Text>
        <Text size="sm">• 50 câu đúng liên tiếp</Text>
      </View>

      {/* Menu items */}
      <ListItem
        LeftComponent={<Text preset="bold">Cài đặt</Text>}
        RightComponent={<Text>›</Text>}
      />
      <ListItem
        LeftComponent={<Text preset="bold">Thông báo</Text>}
        RightComponent={<Text>›</Text>}
      />
      <ListItem
        LeftComponent={<Text preset="bold">Về EnglishApp</Text>}
        RightComponent={<Text>›</Text>}
      />

      {/* DEV: mở màn ImportCourse */}
      {__DEV__ && (
        <Button text="(DEV) Import từ API" onPress={() => navigation.navigate("ImportCourse")} />
      )}

      {/* Logout */}
      <Button
        text="Đăng xuất"
        preset="reversed"
        style={themed($logoutButton)}
        onPress={confirmLogout}
      />
    </Screen>
  )
}

/* ========== styles ========== */
const $container: ThemedStyle<ViewStyle> = ({ spacing }) => ({ padding: spacing.lg })
const $header: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.md,
  marginBottom: spacing.lg,
})
const $avatar: ThemedStyle<ImageStyle> = () => ({ width: 64, height: 64, borderRadius: 32 })
const $userInfo: ThemedStyle<ViewStyle> = () => ({ gap: 2 })
const $card: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: colors.separator,
  padding: spacing.md,
  marginBottom: spacing.lg,
})
const $cardTitle: ThemedStyle<TextStyle> = () => ({ marginBottom: 8 })
const $logoutButton: ThemedStyle<ViewStyle> = ({ spacing }) => ({ marginTop: spacing.xxl })
