/**
 * @format
 */

import { AppRegistry } from 'react-native';
import 'react-native-gesture-handler';
import 'react-native-get-random-values';
import { name as appName } from './app.json';
import App from './src/App';


if (__DEV__) {
    // Temporarily enable console logs to debug issues
    console.log('Debug mode enabled - console logs active');
}

AppRegistry.registerComponent(appName, () => App);
