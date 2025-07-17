import { View } from "react-native"

interface SpacerProps {
    size?: number,
    horizontal?: boolean,
}

const Spacer = ({size = 15, horizontal = false}: SpacerProps ) => {

   const height = horizontal ? 0 : size;
   const width = horizontal ? size : 0;



    return (
        <View style={{width, height}} />
    )
}
export default Spacer;