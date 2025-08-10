import moment from 'moment';
import { useEffect, useRef, useState } from "react";
import { Alert, FlatList, Image, KeyboardAvoidingView, PermissionsAndroid, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import Geolocation from 'react-native-geolocation-service';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { launchImageLibrary } from 'react-native-image-picker';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button, Spacer } from '../components/atoms';
import { config } from '../themes/_config';
import { ProfileScreenProps } from '../types/navigation';

const subCategories = [
    { label: 'Citrus (Lemon, Oranges, Limes, and more)', value: 'citrus' },
    { label: 'Pome (Apples, Pears, Quinces)', value: 'pome' },
    { label: 'Stone (Peaches, Nectarines, Plums, and more)', value: 'stone' },
    { label: 'Tropical and Subtropical (Avocados, Mangoes, Papayas, and more)', value: 'tropical' }
];

const typeOptions = {
    citrus: [
        { label: 'Lemons', value: 'lemons' },
        { label: 'Oranges', value: 'oranges' },
        { label: 'Limes', value: 'limes' },
        { label: 'Oranges', value: 'oranges' },
        { label: 'Grapefruits', value: 'grapefruits' },
        { label: 'Mandarins', value: 'mandarins' },
        { label: 'Tangelos', value: 'tangelos' },
        { label: 'Kumquats', value: 'kumquats' },
    ],
    pome: [
        { label: 'Apples', value: 'apples' },
        { label: 'Pears', value: 'pears' },
        { label: 'Quinces', value: 'quinces' },
    ],
    stone: [
        { label: 'Peaches', value: 'peaches' },
        { label: 'Nectarines', value: 'nectarines' },
        { label: 'Plums', value: 'plums' },
        { label: 'Apricots', value: 'apricots' },
        { label: 'Cherries', value: 'cherries' },
    ],
    tropical: [
        { label: 'Avocados', value: 'avocados' },
        { label: 'Mangoes', value: 'mangoes' },
        { label: 'Papayas', value: 'papayas' },
        { label: 'Bananas', value: 'bananas' },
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


    const [loading, setLoading] = useState<boolean>(false);

    const [listingName, setListingName] = useState('');
    const [description, setDescription] = useState('');

    const [mainCategoryOpen, setMainCategoryOpen] = useState(false);
    const [mainCategory, setMainCategory] = useState(null);

    const [subCategoryOpen, setSubCategoryOpen] = useState(false);
    const [subCategory, setSubCategory] = useState(null);

    const [typeOpen, setTypeOpen] = useState(false);
    const [type, setType] = useState(null);
    const [typeItems, setTypeItems] = useState([]);

    const [varietyOpen, setVarietyOpen] = useState(false);
    const [variety, setVariety] = useState(null);
    const [varietyItems, setVarietyItems] = useState([]);

    const [price, setPrice] = useState<string>('');

    const [quantity, setQuantity] = useState<string>('');

    const [unitOpen, setUnitOpen] = useState(false);
    const [unit, setUnit] = useState(null);

    const [sizeOpen, setSizeOpen] = useState(false);
    const [size, setSize] = useState(null);

    const [bagsAvailable, setBagsAvailable] = useState<string>('');

    const [date, setDate] = useState<Date | null>(null);
    const [startTime, setStartTime] = useState<Date | null>(null);
    const [endTime, setEndTime] = useState<Date | null>(null);
    const [timeMode, setTimeMode] = useState<'start' | 'end' | null>(null);
    const [isTimePickerVisible, setTimePickerVisible] = useState<boolean>(false);

    const [wholeOpen, setWholeOpen] = useState(false);
    const [centsOpen, setCentsOpen] = useState(false);

    const [wholeValue, setWholeValue] = useState(null);
    const [centsValue, setCentsValue] = useState(null);

    const [isPickerVisible, setPickerVisible] = useState(false);
    const [mode, setMode] = useState<'date' | 'time'>('date');

    const [recurrence, setRecurrence] = useState<string>('One-time');
    const [customDates, setCustomDates] = useState<Date[]>([]);
    const [isCustomDatePickerVisible, setCustomDatePickerVisible] = useState(false);

    const [location, setLocation] = useState({
        street: '',
        city: '',
        state: '',
        country: '',
        zipCode: ''
    });

    const [photos, setPhotos] = useState<{ uri: string | undefined; type: string; name: string }[]>([]);
    const [uploading, setUploading] = useState(false);

    const placesRef = useRef<typeof GooglePlacesAutocomplete>(null);

    useEffect(() => {
        const requestLocationPermission = async () => {
            if (Platform.OS === 'android') {
                console.log('Requesting location permission on Android');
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

        const onLocationSuccess = (position) => {
            const { latitude, longitude } = position.coords;
            reverseGeocode(latitude, longitude);
        };

        const onLocationError = (error) => {
            console.error('Geolocation error:', error);
            Alert.alert('Error', 'Unable to get your current location.');
        };

        requestLocationPermission();
    }, []);

    const reverseGeocode = async (latitude, longitude) => {
        console.log('Reverse geocoding coordinates:', latitude, longitude);
        try {
            const apiKey = "AIzaSyDzHyPGPiyk71S9NJl1t6TL06nSuacAATw";
            const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`;
            const res = await fetch(url);
            const data = await res.json();
            console.log('Reverse geocoding URL:', data);

            if (data.status === 'OK') {
                const address = data.results[0];
                const getComponent = (type) =>
                    address.address_components.find((c) => c.types.includes(type))?.long_name || '';

                const street = `${getComponent('street_number')} ${getComponent('route')}`.trim();

                setLocation({
                    street,
                    city: getComponent('locality'),
                    state: getComponent('administrative_area_level_1'),
                    country: getComponent('country'),
                    zipCode: getComponent('postal_code'),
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
            setTypeItems(typeOptions[subCategory] || []);
            setType(null);
        }
    }, [subCategory]);

    useEffect(() => {
        if (type) {
            const varieties = varietyOptions[type] || [];
            setVarietyItems(varieties.map(v => ({ label: v, value: v })));
            setVariety(null);
        }
    }, [type]);

    const handleAddProduct = () => {
        const values = Object.values(location);
        const hasAtLeastOneValue = values.some(val => val && String(val).trim() !== '');
        if (listingName.trim() === '' || mainCategory === null || subCategory === null || type === null || description.trim() === '' || photos.length === 0 || !hasAtLeastOneValue || (wholeValue === 0 && centsValue === 0) || quantity.trim() === '' || unit === null || size === null || bagsAvailable.trim() === '' || date === null || startTime === null || endTime === null) {
            Alert.alert('Oops!', 'Looks like you are missing a few details. Let us fill them in to add your product!');
            return;
        }

        uploadProductWithPhotos()

    }

    const showPicker = (m: 'date' | 'time') => {
        setMode(m);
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
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES ||
                PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE, // fallback for older Android
                {
                    title: 'Storage Permission',
                    message: 'App needs access to your photos.',
                    buttonNeutral: 'Ask Me Later',
                    buttonNegative: 'Cancel',
                    buttonPositive: 'OK',
                }
            );
            return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
        return true; // iOS handled via Info.plist
    };

    const removePhoto = (uriToRemove: string) => {
        setPhotos((prev) => prev.filter(photo => photo.uri !== uriToRemove));
    };


    const pickImage = async () => {

        const hasPermission = requestStoragePermission();

        if (!hasPermission) {
            Alert.alert('Permission Denied', 'You need to grant storage permission to select an image.');
            return;
        }

        try {
            const result = await launchImageLibrary({
                mediaType: 'photo',
                quality: 0.8,
                selectionLimit: 3
            })


            if (result.didCancel) {
                console.log('User cancelled image picker');
                return;
            }

            if (result.errorCode) {
                console.error('Picker Error:', result.errorMessage);
                Alert.alert('Error', result.errorMessage || 'Unknown error');
                return;
            }

            if (result.assets && result.assets.length > 0) {

                const formattedPhotos = result.assets.map(asset => ({
                    uri: asset.uri,
                    type: asset.type ?? 'image/jpeg',
                    name: asset.fileName || 'upload.jpg',
                }))
                setPhotos(formattedPhotos);
            } else {
                console.warn('No image assets found');
            }
        } catch (error) {
            console.error('Error picking image:', error);
            Alert.alert('Error', 'An error occurred while selecting the image.');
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

    const handleUploadImage = async () => {
        uploadProductWithPhotos()
    }

    const uploadProductWithPhotos = async () => {
        setLoading(true)
        const formData = new FormData();
        const price = ((Number(wholeValue) || 0) + ((Number(centsValue) || 0) / 100)) * 100;
        console.log('Price: ', price);



        const operations = {
            query: `
      mutation CreateProduct($input: CreateProductInput!) {
        createProduct(input: $input) {
          id
          name
          photos
        }
      }
    `,
            variables: {
                input: {
                    name: listingName,
                    category: mainCategory,
                    subCategory: subCategory,
                    type: type,
                    variety: variety,
                    description: description,
                    price: Number(price),
                    quantity: Number(quantity),
                    unit: unit,
                    size: size,
                    bagsAvailable: Number(bagsAvailable),
                    address: {
                        street: location.street,
                        city: location.city,
                        state: location.state,
                        country: location.country,
                        zipcode: location.zipCode
                    },
                    pickupSchedule: {
                        date: date,
                        startTime: moment(startTime).format('HH:mm:ss'),
                        endTime: moment(endTime).format('HH:mm:ss'),
                        repeat: recurrence
                    },
                    photos: new Array(photos.length).fill(null),
                    seller: 'seller123'
                },
            },
        };

        console.log('Operations:', JSON.stringify(operations, null, 2));

        const map = {};
        photos.forEach((_, i) => {
            map[i] = [`variables.input.photos.${i}`];
        });



        formData.append('operations', JSON.stringify(operations));
        formData.append('map', JSON.stringify(map));

        photos.forEach((image, i) => {
            formData.append(i.toString(), {
                uri: image.uri,
                name: image.name,
                type: image.type,
            });
        });

        try {
            const res = await fetch('https://pickfresh.ngrok.app/graphql', {
                method: 'POST',
                // headers: {
                //   Authorization: `Bearer your-token`,
                // },
                body: formData,
            })
            const json = await res.json();
            if (json.data) {
                Alert.alert('Success', 'Product uploaded successfully!');
                setLoading(false);
                navigation.goBack();
            }
            console.log('Upload response:', JSON.stringify(json));
            return json.data;
        } catch (error) {
            console.error('Error uploading product:', error);
            Alert.alert('Error', 'An error occurred while uploading the product. Please try again.' + error);
        } finally {
            setLoading(false);
        }
    };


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
                    zIndex={3000}
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}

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
                    zIndex={2500}
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}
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
                    zIndex={2000}
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}
                    itemKey={'value'}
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
                    zIndex={1500}
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}
                />

                <Text style={styles.label}>Description</Text>
                <TextInput style={styles.detailsInput} value={description} onChangeText={setDescription} multiline />

                <Text style={styles.label}>Photo Upload</Text>
                <Button title={photos.length > 0 ? 'Add Image' : 'Select Image'} onPress={pickImage} mode='dark' />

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
                <View style={{ zIndex: 999999, position: 'relative' }}>
                    <GooglePlacesAutocomplete
                        ref={placesRef}
                        placeholder='Search'
                        fetchDetails={true}
                        onPress={(data, details = null) => {
                            const getComponent = (type) =>
                                details?.address_components?.find(c => c.types.includes(type))?.long_name || '';

                            const streetNumber = getComponent('street_number');
                            const route = getComponent('route');
                            const city = getComponent('locality');
                            const state = getComponent('administrative_area_level_1');
                            const country = getComponent('country');
                            const zipCode = getComponent('postal_code');

                            const street = `${streetNumber} ${route}`.trim();

                            // Check which fields are missing
                            const missingFields = [];
                            if (!streetNumber || !route) missingFields.push('Street');
                            if (!city) missingFields.push('City');
                            if (!state) missingFields.push('State');
                            if (!country) missingFields.push('Country');
                            if (!zipCode) missingFields.push('Zip Code');

                            if (missingFields.length > 0) {
                                Alert.alert(
                                    'Incomplete Address',
                                    `The selected location is missing: ${missingFields.join(', ')}. Please choose a more complete address.`,
                                    [
                                        {
                                            text: 'OK',
                                            onPress: () => {
                                                // Clear the input field after pressing OK
                                                placesRef.current?.setAddressText('');
                                            }
                                        }
                                    ]
                                );
                                return;
                            }
                            // If all required parts exist, update the location
                            setLocation({
                                street,
                                city,
                                state,
                                country,
                                zipCode,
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
                                fontSize: 16,
                            },
                            textInputContainer: {
                                borderTopWidth: 0,
                                borderBottomWidth: 0,
                            },
                            listView: {
                                position: 'absolute',
                                top: 50,
                                zIndex: 9999,
                                elevation: 5,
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

                    const fullAddress = `${location.street}, ${location.city}, ${location.state}, ${location.zipCode}, ${location.country}`;
                    placesRef.current?.setAddressText(fullAddress);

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
                        zIndex={5000}
                        listMode="SCROLLVIEW"
                        itemKey="value"
                        placeholder="Dollars"
                        style={styles.dropdown}
                        dropDownContainerStyle={styles.dropdownList}
                        ArrowDownIconComponent={() => (
                            <MIcons name="chevron-down" size={14} color="#666" />
                        )}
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
                        zIndex={4000}
                        listMode="SCROLLVIEW"
                        itemKey="value"
                        placeholder="Cents"
                        style={styles.dropdown}
                        dropDownContainerStyle={styles.dropdownList}
                        ArrowDownIconComponent={() => (
                            <MIcons name="chevron-down" size={14} color="#666" />
                        )}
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
                    zIndex={1000}
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}
                    itemKey={'value'}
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
                    zIndex={900}
                    listMode="SCROLLVIEW"
                    style={{ borderColor: config.colors.darkGray }}
                    itemKey={'value'}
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
                <Button loading={loading} title='Add Product' onPress={handleAddProduct} mode='green' />

                <View style={{ height: 50 }} />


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