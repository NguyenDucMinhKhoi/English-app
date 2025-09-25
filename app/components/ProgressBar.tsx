import { View, ViewStyle } from "react-native"

import { useAppTheme } from "@/theme/context"
import { ThemedStyle } from "@/theme/types"

interface Props {
  value: number // 0..1
  style?: ViewStyle
}

export function ProgressBar({ value, style }: Props) {
  const { themed } = useAppTheme()
  const widthPct = Math.max(0, Math.min(1, value)) * 100

  return (
    <View style={[themed($track), style]}>
      <View style={[themed($bar), { width: `${widthPct}%` }]} />
    </View>
  )
}

const $track: ThemedStyle<ViewStyle> = ({ colors }) => ({
  height: 8,
  backgroundColor: colors.palette.neutral200,
  borderRadius: 8,
  overflow: "hidden",
})

const $bar: ThemedStyle<ViewStyle> = ({ colors }) => ({
  height: "100%",
  backgroundColor: colors.tint,
})
