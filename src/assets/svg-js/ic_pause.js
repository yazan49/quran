import React from "react"
import Svg, { Path } from "react-native-svg"

const Ic_Pause = (props) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    fill="transparent"
    tintColor={null}
  >
    <Path
      d="M6 4.5C6 4.22386 6.22386 4 6.5 4H9.5C9.77614 4 10 4.22386 10 4.5V19.5C10 19.7761 9.77614 20 9.5 20H6.5C6.22386 20 6 19.7761 6 19.5V4.5Z"
      fill={props.tintColor || "#000000"}
    />
    <Path
      d="M14 4.5C14 4.22386 14.2239 4 14.5 4H17.5C17.7761 4 18 4.22386 18 4.5V19.5C18 19.7761 17.7761 20 17.5 20H14.5C14.2239 20 14 19.7761 14 19.5V4.5Z"
      fill={props.tintColor || "#000000"}
    />
  </Svg>
)

export default Ic_Pause
