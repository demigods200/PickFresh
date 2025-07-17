/**
 * @format
 */

import { AppRegistry } from 'react-native';
import 'react-native-gesture-handler';
import 'react-native-get-random-values';
import { name as appName } from './app.json';
import App from './src/App';


if (__DEV__) {
    // Disable all console logs in debug mode
    //   console.log = () => {};
    console.warn = () => { };
    console.error = () => { };
    console.info = () => { };
}

AppRegistry.registerComponent(appName, () => App);
