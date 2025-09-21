import moment from 'moment';
import { useEffect, useRef, useState } from "react";
import { Alert, FlatList, Image, KeyboardAvoidingView, PermissionsAndroid, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import Geolocation from 'react-native-geolocation-service';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { launchImageLibrary } from 'react-native-image-picker';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button, CustomAlert, Spacer } from '../components/atoms';
import useProductStore from '../store/productStore';
import useUserStore from '../store/userStore';
import { config } from '../themes/_config';
import { ProfileScreenProps } from '../types/navigation';
import { getUserId } from '../utils/userStorage';
import { checkEssentialUserInfo, getMissingEssentialFields } from '../utils/validation/profileValidation';

const subCategories = [
    { label: '🍊 Citrus', value: 'citrus' },
    { label: '🍏 Apples & Pears', value: 'apples_pears' },
    { label: '🍑 Stone Fruits', value: 'stone_fruits' },
    { label: '🍇 Grapes & Vines', value: 'grapes_vines' },
    { label: '🍌 Tropicals & Exotics', value: 'tropicals_exotics' },
    { label: '🍉 Melons', value: 'melons' },
    { label: '🍓 Berries', value: 'berries' },
    { label: '🥭 Figs & Unusual', value: 'figs_unusual' },
    { label: '🥥 Nuts & Seeds', value: 'nuts_seeds' },
    { label: '🥑 Avocados & Staples', value: 'avocados_staples' },
    { label: '🌵 Desert & Specialty', value: 'desert_specialty' },
    { label: '🍂 Miscellaneous & Rare', value: 'miscellaneous_rare' }
];

const typeOptions = {
    citrus: [
        { label: 'Oranges', value: 'oranges' },
        { label: 'Mandarins', value: 'mandarins' },
        { label: 'Lemons', value: 'lemons' },
        { label: 'Limes', value: 'limes' },
        { label: 'Grapefruit', value: 'grapefruit' },
        { label: 'Pomelo', value: 'pomelo' }
    ],
    apples_pears: [
        { label: 'Apples', value: 'apples' },
        { label: 'Pears', value: 'pears' }
    ],
    stone_fruits: [
        { label: 'Peaches', value: 'peaches' },
        { label: 'Nectarines', value: 'nectarines' },
        { label: 'Apricots', value: 'apricots' },
        { label: 'Plums', value: 'plums' },
        { label: 'Pluots / Plumcots', value: 'pluots_plumcots' },
        { label: 'Cherries', value: 'cherries' }
    ],
    grapes_vines: [
        { label: 'Grapes', value: 'grapes' },
        { label: 'Passionfruit', value: 'passionfruit' },
        { label: 'Kiwi', value: 'kiwi' }
    ],
    tropicals_exotics: [
        { label: 'Bananas', value: 'bananas' },
        { label: 'Plantains', value: 'plantains' },
        { label: 'Mangoes', value: 'mangoes' },
        { label: 'Papaya', value: 'papaya' },
        { label: 'Pineapple', value: 'pineapple' },
        { label: 'Guava', value: 'guava' },
        { label: 'Sapote', value: 'sapote' },
        { label: 'Cherimoya / Atemoya', value: 'cherimoya_atemoya' },
        { label: 'Soursop (Guanábana)', value: 'soursop' },
        { label: 'Jackfruit / Breadfruit', value: 'jackfruit_breadfruit' },
        { label: 'Longan', value: 'longan' },
        { label: 'Lychee / Rambutan', value: 'lychee_rambutan' },
        { label: 'Starfruit (Carambola)', value: 'starfruit' },
        { label: 'Dragonfruit (Pitaya)', value: 'dragonfruit' },
        { label: 'Mangosteen', value: 'mangosteen' },
        { label: 'Durian', value: 'durian' }
    ],
    melons: [
        { label: 'Watermelon', value: 'watermelon' },
        { label: 'Cantaloupe', value: 'cantaloupe' },
        { label: 'Honeydew', value: 'honeydew' },
        { label: 'Canary Melon', value: 'canary_melon' },
        { label: 'Santa Claus Melon', value: 'santa_claus_melon' }
    ],
    berries: [
        { label: 'Strawberries', value: 'strawberries' },
        { label: 'Raspberries', value: 'raspberries' },
        { label: 'Blackberries', value: 'blackberries' },
        { label: 'Blueberries', value: 'blueberries' },
        { label: 'Mulberries', value: 'mulberries' },
        { label: 'Elderberries', value: 'elderberries' },
        { label: 'Gooseberries', value: 'gooseberries' },
        { label: 'Boysenberries', value: 'boysenberries' },
        { label: 'Currants', value: 'currants' }
    ],
    figs_unusual: [
        { label: 'Figs', value: 'figs' },
        { label: 'Pomegranates', value: 'pomegranates' },
        { label: 'Persimmons', value: 'persimmons' },
        { label: 'Olives', value: 'olives' },
        { label: 'Loquat', value: 'loquat' },
        { label: 'Jujube (Chinese Date)', value: 'jujube' },
        { label: 'Medlar', value: 'medlar' },
        { label: 'Quince', value: 'quince' }
    ],
    nuts_seeds: [
        { label: 'Walnuts', value: 'walnuts' },
        { label: 'Almonds', value: 'almonds' },
        { label: 'Pistachios', value: 'pistachios' },
        { label: 'Pecans', value: 'pecans' },
        { label: 'Chestnuts', value: 'chestnuts' },
        { label: 'Hazelnuts', value: 'hazelnuts' },
        { label: 'Macadamia Nuts', value: 'macadamia_nuts' },
        { label: 'Pine Nuts', value: 'pine_nuts' },
        { label: 'Sunflower Seeds', value: 'sunflower_seeds' }
    ],
    avocados_staples: [
        { label: 'Avocados', value: 'avocados' },
        { label: 'Coconut', value: 'coconut' },
        { label: 'Tamarind', value: 'tamarind' },
        { label: 'Dates', value: 'dates' },
        { label: 'Carob Pods', value: 'carob_pods' }
    ],
    desert_specialty: [
        { label: 'Prickly Pear (Nopal / Tunas)', value: 'prickly_pear' },
        { label: 'Surinam Cherry', value: 'surinam_cherry' },
        { label: 'Jabuticaba (Brazilian grape tree)', value: 'jabuticaba' },
        { label: 'Chiltepin Pepper (wild fruit)', value: 'chiltepin_pepper' }
    ],
    miscellaneous_rare: [
        { label: 'Miracle Fruit (Synsepalum)', value: 'miracle_fruit' },
        { label: 'Ackee', value: 'ackee' },
        { label: 'Kei Apple', value: 'kei_apple' },
        { label: 'Indian Gooseberry (Amla)', value: 'indian_gooseberry' },
        { label: 'Bay Leaves (from fruiting trees)', value: 'bay_leaves' },
        { label: 'Kaffir Lime Leaves', value: 'kaffir_lime_leaves' },
        { label: 'Curry Leaves', value: 'curry_leaves' }
    ]
};

const varietyOptions = {
    lemons: ['Eureka', 'Lisbon', 'Mayer', 'Ponderosa', 'Variegated Pink'],
    oranges: ['Navel', 'Valencia', 'Blood Orange', 'Cara Cara', 'Seville'],
    limes: ['Persian', 'Key Lime', 'Kaffir Lime', 'Finger Lime', 'Desert Lime'],
    grapefruits: ['Ruby Red', 'Marsh', 'Oro Blanco', 'Duncan', 'Star Ruby'],
    mandarins: ['Clementine', 'Satsuma', 'Tangerine', 'Dancy', 'Honey Murcott'],
    tangelos: ['Minneola', 'Orlando', 'Seminole', 'Nova', 'Ugli Fruit'],
    kumquats: ['Nagami', 'Meiwa', 'Fukushu', 'Hong Kong', 'Marumi'],

    apples: ['Fuji', 'Gala', 'Granny Smith', 'Honeycrisp', 'Red Delicious'],
    pears: ['Bartlett', 'Bosc', 'Anjou', 'Asian Pear', 'Comice'],
    quinces: ['Pineapple', 'Smyrna', 'Champion', 'Orange', 'Van Deman'],
    peaches: ['Elberta', 'Redhaven', 'Dobut (Saturn)', 'White Lady', 'Ohenry'],
    nectarines: ['Fantasia', 'Snow Queen', 'Arctic Star', 'Flavortop', 'Panamint'],
    plums: ['Santa Rosa', 'Satsuma', 'Black Beauty', 'Elephant Heart', 'Methley'],
    apricots: ['Blenheim', 'Moorpark', 'Tilton', 'Goldcot', 'Royal'],
    cherries: ['Bing', 'Rainier', 'Lapins', 'Sweetheart', 'Stella'],
    avocados: ['Hass', 'Fuerte', 'Bacon', 'Zutano', 'Reed'],
    mangoes: ['Haden', 'Tommy Atkins', 'Kent', 'Ataulfo', 'Keitt'],
    papayas: ['Solo', 'Maradol', 'Sunrise', 'Red Lady', 'Tainung'],
    bananas: ['Cavendish', 'Plantain'],
};

const unitItems = [
    { label: 'Piece', value: 'piece' },
    { label: 'Pack', value: 'pack' },
    { label: 'Pound', value: 'pound' }
];

const sizeItems = [
    { label: 'Small', value: 'small' },
    { label: 'Medium', value: 'medium' },
    { label: 'Large', value: 'large' }
];

const recurrenceOptions = [
    'One-time',
    'Daily',
    'Every Other Day',
    'Weekends Only',
    'Weekly',
];


const wholeItems = Array.from({ length: 21 }, (_, i) => ({
    label: `${i}`,
    value: i,
}));

const centsItems = Array.from({ length: 20 }, (_, i) => ({
    label: `${i * 5}`.padStart(2, "0"),
    value: i * 5,
}));


const AddProductScreen = ({ navigation, route }: ProfileScreenProps) => {
    // Get route params - handle different route types
    const routeParams = route.params as any;
    const mode = routeParams?.mode || 'create';
    const productId = routeParams?.productId;

    console.log("Edit product id", productId);
    // Zustand store
    const {
        mode: storeMode,
        formData,
        isLoading,
        isSaving,
        setMode,
        setCurrentProductId,
        setFormData,
        resetForm,
        loadProductForEdit,
        saveProduct
    } = useProductStore();

    const { user } = useUserStore();

    const [loading, setLoading] = useState<boolean>(false);

    const [listingName, setListingName] = useState(formData.name || '');
    const [description, setDescription] = useState(formData.description || '');

    const [mainCategoryOpen, setMainCategoryOpen] = useState(false);
    const [mainCategory, setMainCategory] = useState(formData.category || null);

    const [subCategoryOpen, setSubCategoryOpen] = useState(false);
    const [subCategory, setSubCategory] = useState(formData.subCategory || null);

    const [typeOpen, setTypeOpen] = useState(false);
    const [type, setType] = useState(formData.type || null);
    const [typeItems, setTypeItems] = useState<{label: string; value: string}[]>([]);

    const [varietyOpen, setVarietyOpen] = useState(false);
    const [variety, setVariety] = useState(formData.variety || "");
    const [varietyItems, setVarietyItems] = useState<{label: string; value: string}[]>([]);

    const [price, setPrice] = useState<string>('');

    const [quantity, setQuantity] = useState<string>(formData.quantity ? formData.quantity.toString() : '');

    const [unitOpen, setUnitOpen] = useState(false);
    const [unit, setUnit] = useState(formData.unit || null);

    const [sizeOpen, setSizeOpen] = useState(false);
    const [size, setSize] = useState(formData.size || null);

    const [bagsAvailable, setBagsAvailable] = useState<string>(formData.bagsAvailable ? formData.bagsAvailable.toString() : '');

    const [date, setDate] = useState<Date | null>(formData.pickupSchedule.date);
    const [startTime, setStartTime] = useState<Date | null>(formData.pickupSchedule.startTime);
    const [endTime, setEndTime] = useState<Date | null>(formData.pickupSchedule.endTime);
    const [timeMode, setTimeMode] = useState<'start' | 'end' | null>(null);
    const [isTimePickerVisible, setTimePickerVisible] = useState<boolean>(false);

    const [wholeOpen, setWholeOpen] = useState(false);
    const [centsOpen, setCentsOpen] = useState(false);

    const [wholeValue, setWholeValue] = useState(null);
    const [centsValue, setCentsValue] = useState(null);

    const [isPickerVisible, setPickerVisible] = useState(false);
    const [dateTimeMode, setDateTimeMode] = useState<'date' | 'time'>('date');

    const [recurrence, setRecurrence] = useState<string>(formData.pickupSchedule.repeat || 'One-time');
    const [customDates, setCustomDates] = useState<Date[]>([]);
    const [isCustomDatePickerVisible, setCustomDatePickerVisible] = useState(false);

    // Custom alert states
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertConfig, setAlertConfig] = useState({
        title: '',
        message: '',
        type: 'info' as 'success' | 'error' | 'warning' | 'info',
        onConfirm: () => {},
        showCancel: false,
    });

    const [location, setLocation] = useState({
        street: formData.address.street || '',
        city: formData.address.city || '',
        state: formData.address.state || '',
        country: formData.address.country || '',
        zipcode: formData.address.zipcode || ''
    });

    const [photos, setPhotos] = useState<{ uri: string | undefined; type: string; name: string }[]>(formData.photos || []);
    const [uploading, setUploading] = useState(false);

    const placesRef = useRef<any>(null);

    // Helper function to show custom alerts
    const showCustomAlert = (
        title: string,
        message: string,
        type: 'success' | 'error' | 'warning' | 'info' = 'info',
        onConfirm?: () => void,
        showCancel: boolean = false
    ) => {
        setAlertConfig({
            title,
            message,
            type,
            onConfirm: onConfirm || (() => setAlertVisible(false)),
            showCancel,
        });
        setAlertVisible(true);
    };

    // Update navigation header title based on mode
    useEffect(() => {
        navigation.setOptions({
            title: mode === 'edit' ? 'Edit Product' : 'Add Product'
        });
    }, [mode, navigation]);

    // Handle mode changes and load product data
    useEffect(() => {
        if (mode === 'edit' && productId) {
            setMode('edit');
            setCurrentProductId(productId);
            loadProductForEdit(productId);
        } else {
            setMode('create');
            resetForm();
        }
    }, [mode, productId]);

    useEffect(() => {
        const requestLocationPermission = async () => {
            if (Platform.OS === 'android') {
            
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                    {
                        title: 'Location Permission',
                        message: 'We need access to your location to autofill your address.',
                        buttonNeutral: 'Ask Me Later',
                        buttonNegative: 'Cancel',
                        buttonPositive: 'OK',
                    }
                );

                if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                    Geolocation.getCurrentPosition(onLocationSuccess, onLocationError, {
                        enableHighAccuracy: true,
                        timeout: 15000,
                        maximumAge: 10000,
                    });
                }
            } else {
                const status = await Geolocation.requestAuthorization('whenInUse');
                if (status === 'granted') {
                    Geolocation.getCurrentPosition(onLocationSuccess, onLocationError, {
                        enableHighAccuracy: true,
                        timeout: 15000,
                        maximumAge: 10000,
                    });
                }
            }
        };

        const onLocationSuccess = (position: any) => {
            const { latitude, longitude } = position.coords;
            reverseGeocode(latitude, longitude);
        };

        const onLocationError = (error: any) => {
            console.error('Geolocation error:', error);
            showCustomAlert('Error', 'Unable to get your current location.', 'error');
        };

        requestLocationPermission();
    }, []);

    const reverseGeocode = async (latitude: number, longitude: number) => {

        try {
            const apiKey = "AIzaSyDzHyPGPiyk71S9NJl1t6TL06nSuacAATw";
            const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`;
            const res = await fetch(url);
            const data = await res.json();
    

            if (data.status === 'OK') {
                const address = data.results[0];
                const getComponent = (type: string) =>
                    address.address_components.find((c: any) => c.types.includes(type))?.long_name || '';

                const street = `${getComponent('street_number')} ${getComponent('route')}`.trim();

                setLocation({
                    street,
                    city: getComponent('locality'),
                    state: getComponent('administrative_area_level_1'),
                    country: getComponent('country'),
                    zipcode: getComponent('postal_code'),
                });
            } else {
                console.warn('Failed to get address:', data.status);
            }
        } catch (error) {
            console.error('Reverse geocoding failed:', error);
        }
    };





    useEffect(() => {
        if (subCategory) {
            setTypeItems((typeOptions as any)[subCategory] || []);
            setType('');
        }
    }, [subCategory]);

    useEffect(() => {
        if (type) {
            const varieties = varietyOptions[type as keyof typeof varietyOptions] || [];
            setVarietyItems(varieties.map(v => ({ label: v, value: v })));
            setVariety('');
        }
    }, [type]);

    // Comprehensive validation function
    const validateForm = () => {
        const missingFields = [];
        
        if (listingName.trim() === '') missingFields.push('Product Name');
        if (mainCategory === null) missingFields.push('Main Category');
        if (subCategory === null) missingFields.push('Sub Category');
        if (type === null) missingFields.push('Type');
        if (description.trim() === '') missingFields.push('Description');
        if (photos.length === 0) missingFields.push('Product Photos');
        
        const values = Object.values(location);
        const hasAtLeastOneValue = values.some(val => val && String(val).trim() !== '');
        if (!hasAtLeastOneValue) missingFields.push('Location');
        
        if (wholeValue === null && centsValue === null) missingFields.push('Price');
        if (quantity.trim() === '') missingFields.push('Quantity');
        if (unit === null) missingFields.push('Unit');
        if (size === null) missingFields.push('Size');
        if (bagsAvailable.trim() === '') missingFields.push('Bags Available');
        if (date === null) missingFields.push('Pickup Date');
        if (startTime === null) missingFields.push('Start Time');
        if (endTime === null) missingFields.push('End Time');
        
        return missingFields;
    };

    const handleAddProduct = async () => {
        // Validate essential user info before adding product
        const { user } = useUserStore.getState();
        console.log('🔍 AddProductScreen: User data for validation:', user);
        
        if (!user || !checkEssentialUserInfo(user)) {
            const missingFields = user ? getMissingEssentialFields(user) : ['User not found'];
            console.log('❌ AddProductScreen: Missing fields:', missingFields);
            Alert.alert(
                'Profile Incomplete',
                `Please complete your profile first. Missing: ${missingFields.join(', ')}.`,
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Complete Profile', onPress: () => {
                        console.log('🚀 AddProductScreen: Attempting to navigate to AccountDetails');
                        console.log('🚀 AddProductScreen: Navigation object:', navigation);
                        console.log('🚀 AddProductScreen: Available routes:', navigation.getState()?.routes);
                        try {
                            // Navigate to Profile tab first, then to AccountDetails
                            navigation.navigate('Profile');
                            setTimeout(() => {
                                navigation.navigate('AccountDetails');
                            }, 100);
                            console.log('✅ AddProductScreen: Navigation command sent successfully');
                        } catch (error) {
                            console.error('❌ AddProductScreen: Navigation error:', error);
                        }
                    }}
                ]
            );
            return;
        }
        
        console.log('✅ AddProductScreen: User validation passed');

        // Use comprehensive validation
        const missingFields = validateForm();
        if (missingFields.length > 0) {
            const fieldList = missingFields.map(field => `• ${field}`).join('\n');
            showCustomAlert(
                'Missing Required Information', 
                `Please fill in the following required fields:\n\n${fieldList}\n\nAll fields are required to create your product listing.`, 
                'warning'
            );
            return;
        }

        // Update form data in store
        const price = ((Number(wholeValue) || 0) + ((Number(centsValue) || 0) / 100)) * 100;
        
        const filteredPhotos = photos.filter(photo => photo.uri !== undefined);
        
        const currentUserId = getUserId();
        if (!currentUserId) {
            Alert.alert('Error', 'User ID not found. Please log in again.');
            return;
        }
        
        setFormData({
            seller: currentUserId, // Use user's actual name for display
            name: listingName,
            category: mainCategory || '',
            subCategory: subCategory || '',
            type: type || '',
            variety: variety || '',
            description: description,
            price: price,
            quantity: Number(quantity),
            unit: unit || '',
            size: size || '',
            bagsAvailable: Number(bagsAvailable),
            address: location,
            pickupSchedule: {
                date: date,
                startTime: startTime,
                endTime: endTime,
                repeat: recurrence
            },
            photos: filteredPhotos as Array<{ uri: string; name: string; type: string; }>
        });

        // Save product using store
        const success = await saveProduct();
        if (success) {
            showCustomAlert('Success', mode === 'edit' ? 'Product updated successfully!' : 'Product added successfully!', 'success', () => {
                setAlertVisible(false);
                navigation.goBack();
            });
        } else {
            showCustomAlert('Error', 'Failed to save product. Please try again.', 'error');
        }
    }

    const showPicker = (m: 'date' | 'time') => {
        setDateTimeMode(m);
        setPickerVisible(true);
    };

    const handleConfirm = (selectedDate: Date) => {
        setDate(selectedDate);
        setPickerVisible(false);
    };

    const handleCustomDateConfirm = (selectedDate: Date) => {
        setCustomDates((prev) => [...prev, selectedDate]);
        setCustomDatePickerVisible(false);
    };

    const handleTimeConfirm = (selectedTime: Date) => {
        if (timeMode === 'start') {
            setStartTime(selectedTime);
        } else {
            setEndTime(selectedTime);
        }
        setTimePickerVisible(false);
    };

    const toggleCustomDate = () => {
        setCustomDatePickerVisible(true);
    };


    const requestStoragePermission = async () => {
        if (Platform.OS === 'android') {
            // Check Android version for appropriate permission
            const androidVersion = Platform.Version;
            
            let permission;
            if (androidVersion >= 33) {
                // Android 13+ (API 33+) - use READ_MEDIA_IMAGES
                permission = PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES;
            } else {
                // Android 12 and below - use READ_EXTERNAL_STORAGE
                permission = PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;
            }
            
            console.log('🔍 Checking storage permission:', permission);
            
            // First check if permission is already granted
            const hasPermission = await PermissionsAndroid.check(permission);
            console.log('🔍 Permission already granted:', hasPermission);
            
            if (hasPermission) {
                return true;
            }
            
            console.log('🔍 Requesting storage permission:', permission);
            
            const granted = await PermissionsAndroid.request(
                permission,
                {
                    title: 'Storage Permission',
                    message: 'App needs access to your photos to upload product images.',
                    buttonNeutral: 'Ask Me Later',
                    buttonNegative: 'Cancel',
                    buttonPositive: 'OK',
                }
            );
            
            console.log('🔍 Permission result:', granted);
            return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
        return true; // iOS handled via Info.plist
    };

    const removePhoto = (uriToRemove: string) => {
        setPhotos((prev) => prev.filter(photo => photo.uri !== uriToRemove));
    };


    const pickImage = async () => {
        // Check if already at maximum photos
        if (photos.length >= 5) {
            showCustomAlert('Maximum Photos Reached', 'You can upload a maximum of 5 photos per product.', 'warning');
            return;
        }

        // Show loading state while checking permissions
        setUploading(true);

        try {
            // Request permission and wait for it to be fully granted
            const hasPermission = await requestStoragePermission();

            if (!hasPermission) {
                showCustomAlert('Permission Denied', 'You need to grant storage permission to select an image.', 'error');
                return;
            }

            // Add a small delay to ensure permission is fully processed
            await new Promise(resolve => setTimeout(resolve, 100));

            console.log('🔍 Opening image picker...');
            const result = await launchImageLibrary({
                mediaType: 'photo',
                quality: 0.8,
                selectionLimit: 5
            });

            console.log('🔍 Image picker result:', result);

            if (result.didCancel) {
                console.log('🔍 User cancelled image selection');
                return;
            }

            if (result.errorCode) {
                console.error('Picker Error:', result.errorMessage);
                showCustomAlert('Error', result.errorMessage || 'Unknown error', 'error');
                return;
            }

            if (result.assets && result.assets.length > 0) {
                const formattedPhotos = result.assets.map(asset => ({
                    uri: asset.uri,
                    type: asset.type ?? 'image/jpeg',
                    name: asset.fileName || 'upload.jpg',
                }));

                // Check if adding these photos would exceed the limit
                const totalPhotos = photos.length + formattedPhotos.length;
                if (totalPhotos > 5) {
                    const remainingSlots = 5 - photos.length;
                    showCustomAlert(
                        'Too Many Photos', 
                        `You can only add ${remainingSlots} more photo${remainingSlots === 1 ? '' : 's'}. Please select fewer photos.`, 
                        'warning'
                    );
                    return;
                }

                // Append new photos to existing ones
                setPhotos(prev => [...prev, ...formattedPhotos]);
                console.log('✅ Images added successfully');
            } else {
                console.warn('No image assets found');
            }
        } catch (error) {
            console.error('Error picking image:', error);
            showCustomAlert('Error', 'An error occurred while selecting the image.', 'error');
        } finally {
            setUploading(false);
        }
    }

    const renderRecurrenceOption = (item: string) => (
        <TouchableOpacity
            key={item}
            style={[
                styles.option,
                recurrence === item && styles.optionSelected,
            ]}
            onPress={() => setRecurrence(item)}
        >
            <Text style={recurrence === item ? styles.optionTextSelected : styles.optionText}>
                {item}
            </Text>
        </TouchableOpacity>
    );

    const removeCustomDate = (indexToRemove: number) => {
        setCustomDates(prev => prev.filter((_, i) => i !== indexToRemove));
    };

    const renderCustomDate = ({ item, index }: { item: Date; index: number }) => {
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                <Text>• {moment(item).format('ddd, MMM D, YYYY')}</Text>
                <TouchableOpacity style={{ marginLeft: 10 }} onPress={() => removeCustomDate(index)}>
                    <MIcons name='close' size={18} />
                </TouchableOpacity>
            </View>
        )
    }




    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }} keyboardVerticalOffset={80}>
            <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
                <Text style={styles.label}>Product Name</Text>
                <TextInput
                    style={styles.input}
                    value={listingName}
                    onChangeText={setListingName}
                    keyboardType="default"
                />

                <Text style={styles.label}>Main Category</Text>
                <DropDownPicker
                    open={mainCategoryOpen}
                    setOpen={(open) => {
                        setMainCategoryOpen(open);
                        if (open) {
                            setSubCategoryOpen(false);
                            setTypeOpen(false);
                            setVarietyOpen(false);
                            setUnitOpen(false);
                            setSizeOpen(false);
                        }
                    }}
                    value={mainCategory}
                    setValue={setMainCategory}
                    items={[{ label: 'Fruit', value: 'fruit' }]}
                    
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}
                    zIndex={5000}
                    zIndexInverse={4000}
                />

                <Text style={styles.label}>Sub Category</Text>
                <DropDownPicker
                    open={subCategoryOpen}
                    setOpen={(open) => {
                        setSubCategoryOpen(open);
                        if (open) {
                            setMainCategoryOpen(false);
                            setTypeOpen(false);
                            setVarietyOpen(false);
                            setUnitOpen(false);
                            setSizeOpen(false);
                        }
                    }}
                    value={subCategory}
                    setValue={setSubCategory}
                    items={subCategories}
                    
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}
                    zIndex={4000}
                    zIndexInverse={5000}
                />

                <Text style={styles.label}>Type</Text>
                <DropDownPicker
                    open={typeOpen}
                    setOpen={(open) => {
                        setTypeOpen(open);
                        if (open) {
                            setMainCategoryOpen(false);
                            setSubCategoryOpen(false);
                            setVarietyOpen(false);
                            setUnitOpen(false);
                            setSizeOpen(false);
                        }
                    }}
                    value={type}
                    setValue={setType}
                    items={typeItems}
                    
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}
                    itemKey={'value'}
                    zIndex={3000}
                    zIndexInverse={6000}
                />

                <Text style={styles.label}>Variety</Text>
                <DropDownPicker
                    open={varietyOpen}
                    setOpen={(open) => {
                        setVarietyOpen(open);
                        if (open) {
                            setMainCategoryOpen(false);
                            setSubCategoryOpen(false);
                            setTypeOpen(false);
                            setUnitOpen(false);
                            setSizeOpen(false);
                        }
                    }}
                    value={variety}
                    setValue={setVariety}
                    items={varietyItems}
                    placeholder="No variety"
                    placeholderStyle={{ color: '#999' }}
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}
                    zIndex={2000}
                    zIndexInverse={7000}
                />

                <Text style={styles.label}>Description</Text>
                <TextInput style={styles.detailsInput} value={description} onChangeText={setDescription} multiline />

                <Text style={styles.label}>Photo Upload {photos.length > 0 && `(${photos.length}/5)`}</Text>
                <Button 
                    title={
                        photos.length === 0 ? 'Select Image' : 
                        photos.length < 5 ? 'Add More Images' : 
                        'Maximum 5 photos reached'
                    } 
                    onPress={pickImage} 
                    mode='dark' 
                />

                {photos.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
                        {photos.map((photo, index) => (
                            <View key={photo.uri || index} style={{ position: 'relative', margin: 5 }}>
                                <Image
                                    source={{ uri: photo.uri }}
                                    style={{ width: 100, height: 100, borderRadius: 8 }}
                                />
                                <TouchableOpacity
                                    onPress={() => removePhoto(photo.uri as string)}
                                    style={{
                                        position: 'absolute',
                                        top: -6,
                                        right: -6,
                                        backgroundColor: 'red',
                                        borderRadius: 12,
                                        width: 24,
                                        height: 24,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Text style={{ color: 'white', fontWeight: 'bold' }}>×</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                )}
                <Text style={styles.label}>Location</Text>
                <View style={{ position: 'relative' }}>
                    <GooglePlacesAutocomplete
                        ref={placesRef}
                        placeholder='Street Number, Route, City, State, Country, Zip Code'
                        fetchDetails={true}
                        onPress={(data, details = null) => {
                            const getComponent = (type: string) =>
                                details?.address_components?.find((c: any) => c.types.includes(type))?.long_name || '';

                            const streetNumber = getComponent('street_number');
                            const route = getComponent('route');
                            const city = getComponent('locality');
                            const state = getComponent('administrative_area_level_1');
                            const country = getComponent('country');
                            const zipcode = getComponent('postal_code');

                            const street = `${streetNumber} ${route}`.trim();

                            // Check which fields are missing
                            const missingFields = [];
                            if (!streetNumber || !route) missingFields.push('Street');
                            if (!city) missingFields.push('City');
                            if (!state) missingFields.push('State');
                            if (!country) missingFields.push('Country');
                            if (!zipcode) missingFields.push('Zip Code');

                            if (missingFields.length > 0) {
                                showCustomAlert(
                                    'Incomplete Address',
                                    `The selected location is missing: ${missingFields.join(', ')}. Please choose a more complete address.`,
                                    'warning',
                                    () => {
                                        setAlertVisible(false);
                                        // Clear the input field after pressing OK
                                        placesRef.current?.setAddressText('');
                                    }
                                );
                                return;
                            }
                            // If all required parts exist, update the location
                            setLocation({
                                street,
                                city,
                                state,
                                country,
                                zipcode,
                            });
                        }}
                        query={
                            {
                                key: "AIzaSyDzHyPGPiyk71S9NJl1t6TL06nSuacAATw",
                                language: 'en',
                            }

                        }
                        styles={{
                            container: {
                                marginTop: 4,
                                borderWidth: 0,
                            },
                            textInput: {
                                borderWidth: 1,
                                borderColor: '#ccc',
                                padding: 8,
                                borderRadius: 6,
                                fontSize: 14,
                                zIndex: 10000,
                            },
                            textInputContainer: {
                                borderTopWidth: 0,
                                borderBottomWidth: 0,
                                zIndex: 10000,
                            },
                            listView: {
                                position: 'absolute',
                                top: 50,
                                zIndex: 10000,
                                elevation: 10,
                                backgroundColor: 'white',
                                borderWidth: 1,
                                borderColor: '#ccc',
                                borderRadius: 6,
                            },
                            row: {
                                padding: 10,
                            },
                        }}
                    />

                </View>

                <Button title='Use Current Location' onPress={() => {

                    const fullAddress = `${location.street}, ${location.city}, ${location.state}, ${location.zipcode}, ${location.country}`;
                    placesRef.current?.setAddressText?.(fullAddress);

                }} />


                <Text style={styles.label}>Price</Text>
                <View style={styles.priceRow}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold' }}>$</Text>
                    <DropDownPicker
                        open={wholeOpen}
                        setOpen={(open) => {
                            setWholeOpen(open);
                            if (open) {
                                setMainCategoryOpen(false);
                                setSubCategoryOpen(false);
                                setTypeOpen(false);
                                setVarietyOpen(false);
                                setSizeOpen(false);
                                setCentsOpen(false);
                            }
                        }}
                        value={wholeValue}
                        setValue={setWholeValue}
                        items={wholeItems}
                        
                        listMode="SCROLLVIEW"
                        itemKey="value"
                        placeholder="Dollars"
                        style={styles.dropdown}
                        dropDownContainerStyle={styles.dropdownList}
                        ArrowDownIconComponent={() => (
                            <MIcons name="chevron-down" size={14} color="#666" />
                        )}
                        zIndex={1500}
                        zIndexInverse={8500}
                    />

                    <DropDownPicker
                        open={centsOpen}
                        setOpen={(open) => {
                            setCentsOpen(open);
                            if (open) {
                                setMainCategoryOpen(false);
                                setSubCategoryOpen(false);
                                setTypeOpen(false);
                                setVarietyOpen(false);
                                setSizeOpen(false);
                                setWholeOpen(false);
                            }
                        }}
                        value={centsValue}
                        setValue={setCentsValue}
                        items={centsItems}
                        
                        listMode="SCROLLVIEW"
                        itemKey="value"
                        placeholder="Cents"
                        style={styles.dropdown}
                        dropDownContainerStyle={styles.dropdownList}
                        ArrowDownIconComponent={() => (
                            <MIcons name="chevron-down" size={14} color="#666" />
                        )}
                        zIndex={1200}
                        zIndexInverse={8800}
                    />
                </View>


                <Text style={styles.label}>Quantity</Text>
                <TextInput
                    style={styles.input}
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="number-pad"
                />

                <Text style={styles.label}>Unit</Text>
                <DropDownPicker
                    open={unitOpen}
                    setOpen={(open) => {
                        setUnitOpen(open);
                        if (open) {
                            setMainCategoryOpen(false);
                            setSubCategoryOpen(false);
                            setTypeOpen(false);
                            setVarietyOpen(false);
                            setSizeOpen(false);
                        }
                    }}
                    value={unit}
                    setValue={setUnit}
                    items={unitItems}
                    
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}
                    itemKey={'value'}
                    zIndex={1000}
                    zIndexInverse={8000}
                />

                <Text style={styles.label}>Size</Text>
                <DropDownPicker
                    open={sizeOpen}
                    setOpen={(open) => {
                        setSizeOpen(open);
                        if (open) {
                            setMainCategoryOpen(false);
                            setSubCategoryOpen(false);
                            setTypeOpen(false);
                            setVarietyOpen(false);
                            setUnitOpen(false);
                        }
                    }}
                    value={size}
                    setValue={setSize}
                    items={sizeItems}
                    
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}
                    itemKey={'value'}
                    zIndex={500}
                    zIndexInverse={9000}
                />

                <Text style={styles.label}>Bags Available</Text>
                <TextInput
                    style={styles.input}
                    value={bagsAvailable}
                    onChangeText={setBagsAvailable}
                    keyboardType="number-pad"
                />

                <Text style={styles.label}>Set Pickup Schedule</Text>

                <TouchableOpacity style={styles.button} onPress={() => showPicker('date')}>
                    <Text style={styles.buttonText}> {date ? moment(date).format('ddd, MMM D, YYYY') : 'Choose Date'}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.button} onPress={() => {
                    setTimeMode('start');
                    setTimePickerVisible(true);
                }}>
                    <Text style={styles.buttonText}> {startTime ? moment(startTime).format('h:mm A') : 'Choose Start Time'}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.button} onPress={() => {
                    setTimeMode('end');
                    setTimePickerVisible(true);
                }}>
                    <Text style={styles.buttonText}> {endTime ? moment(endTime).format('h:mm A') : 'Choose End Time'}</Text>
                </TouchableOpacity>

                <Text style={styles.subHeading}>Repeat</Text>
                <FlatList
                    data={recurrenceOptions}
                    renderItem={({ item }) => renderRecurrenceOption(item)}
                    keyExtractor={(item) => item}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ marginVertical: 10 }}
                />

                {recurrence === 'Custom Dates' && (
                    <TouchableOpacity style={styles.addCustomDate} onPress={toggleCustomDate}>
                        <Text style={styles.addCustomDateText}>+ Add Custom Date</Text>
                    </TouchableOpacity>
                )}

                {/* {renderSelectedDates()} */}
                {recurrence === 'Custom Dates' && <FlatList scrollEnabled={false} data={customDates} renderItem={renderCustomDate} />}


                <DateTimePickerModal
                    isVisible={isPickerVisible}
                    mode={"date"}
                    date={date || new Date()}
                    onConfirm={handleConfirm}
                    onCancel={() => setPickerVisible(false)}
                    is24Hour={false}
                />

                <DateTimePickerModal
                    isVisible={isTimePickerVisible}
                    mode={"time"}
                    date={new Date()}
                    onConfirm={handleTimeConfirm}
                    onCancel={() => setTimePickerVisible(false)}
                    is24Hour={false}
                />

                <DateTimePickerModal
                    isVisible={isCustomDatePickerVisible}
                    mode="date"
                    onConfirm={handleCustomDateConfirm}
                    onCancel={() => setCustomDatePickerVisible(false)}
                />
                <Spacer size={50} />
                <Button loading={isSaving} title={mode === 'edit' ? 'Update Product' : 'Add Product'} onPress={handleAddProduct} mode='green' />

                <View style={{ height: 50 }} />

                {/* Custom Alert */}
                <CustomAlert
                    visible={alertVisible}
                    title={alertConfig.title}
                    message={alertConfig.message}
                    type={alertConfig.type}
                    onConfirm={alertConfig.onConfirm}
                    onCancel={() => setAlertVisible(false)}
                    showCancel={alertConfig.showCancel}
                />

            </ScrollView>
        </KeyboardAvoidingView>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: 'white',
    },
    label: {
        marginTop: 12,
        marginBottom: 4,
        fontWeight: 'bold'
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 8,
        borderRadius: 6,
        marginTop: 4
    },
    detailsInput: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 8,
        borderRadius: 6,
        marginTop: 4,
        height: 100,
        textAlignVertical: 'top'
    },
    placeholderButton: {
        backgroundColor: '#f0f0f0',
        padding: 12,
        borderRadius: 6,
        marginTop: 6,
        alignItems: 'center'
    },
    option: {
        paddingVertical: 8,
        paddingHorizontal: 15,
        backgroundColor: '#f0f0f0',
        borderRadius: 5,
        marginRight: 10,
    },
    optionSelected: {
        backgroundColor: '#4caf50',
    },
    optionText: {
        color: '#333',
    },
    optionTextSelected: {
        color: '#fff',
        fontWeight: '600',
    },
    heading: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 20,
    },
    subHeading: {
        marginBottom: 4,
        fontWeight: 'medium'
    },
    button: {
        borderColor: config.colors.darkGray,
        borderWidth: StyleSheet.hairlineWidth,
        padding: 8,
        borderRadius: 6,
        alignItems: 'center',
        marginBottom: 10,
    },
    buttonText: {
        fontSize: 14,
    },
    addCustomDate: {
        marginTop: 10,
        paddingVertical: 10,
    },
    addCustomDateText: {
        color: '#4caf50',
        fontWeight: '500',
    },
    priceRow: {
        gap: 10,
        width: '30%',
        flexDirection: 'row',
        alignItems: 'center'
    },
    dropdown: {
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 6,
        minHeight: 40,
        width: 100
    },
    dropdownList: {
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 6,
        width: 100
    },


});

export default AddProductScreen;
