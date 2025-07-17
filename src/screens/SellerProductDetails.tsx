import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import fruitData from '../api/mockData';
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
    { label: 'Pack', value: 'pack' }
];

const sizeItems = [
    { label: 'Small', value: 'small' },
    { label: 'Medium', value: 'medium' },
    { label: 'Large', value: 'large' }
];

const SellerProductDetails = ({ navigation, route }: ProfileScreenProps) => {

    const { id } = route.params
    const data = fruitData.allFruits.find(item => item.name === id)
    const [description, setDescription] = useState('');

    
    const [mainCategoryOpen, setMainCategoryOpen] = useState(false);
    const [mainCategory, setMainCategory] = useState('fruit');
    
    const [subCategoryOpen, setSubCategoryOpen] = useState(false);
    const [subCategory, setSubCategory] = useState(data?.subCategory);
    
    const [typeOpen, setTypeOpen] = useState(false);
    const [type, setType] = useState(data?.type);
    const [typeItems, setTypeItems] = useState(typeOptions[data?.subCategory]);
    console.log( type, typeOptions)
    
    const [varietyOpen, setVarietyOpen] = useState(false);
    const [variety, setVariety] = useState(data.name);
    const [varietyItems, setVarietyItems] = useState(varietyOptions[data?.type]);

    const [price, setPrice] = useState(( data?.price as number / 100).toFixed(2));

    const [quantity, setQuantity] = useState(data?.quantity.toString());

    const [unitOpen, setUnitOpen] = useState(false);
    const [unit, setUnit] = useState(null);

    const [sizeOpen, setSizeOpen] = useState(false);
    const [size, setSize] = useState(null);

    const [bagsAvailable, setBagsAvailable] = useState('');

    const [showDatePicker, setShowDatePicker] = useState(false);

    const [timeSlot, setTimeSlot] = useState({ start: null, end: null });
    const [currentField, setCurrentField] = useState(null);

    const [repeatOpen, setRepeatOpen] = useState(false);
    const [repeatValue, setRepeatValue] = useState("none");
    const [repeatItems, setRepeatItems] = useState([
        { label: "Does not repeat", value: "none" },
        { label: "Daily", value: "daily" },
        { label: "Every other day", value: "every_other_day" },
        { label: "Weekly", value: "weekly" },
    ]);

    const [location, setLocation] = useState({
        street: '',
        city: '',
        state: '',
        country: '',
    });

    useEffect(() => {
        if (type) {
            const varieties = varietyOptions[type] || [];
            setVarietyItems(varieties.map(v => ({ label: v, value: v })));
            setVariety(data?.name);
        }
    }, [type]);

    const handleConfirm = (date) => {
        setTimeSlot((prev) => ({
            ...prev,
            [currentField]: date,
        }));
        setShowDatePicker(false);
    };

    const openPicker = (field) => {
        setCurrentField(field);
        setShowDatePicker(true);
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }} keyboardVerticalOffset={80}>
            <ScrollView style={styles.container}>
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
                <TouchableOpacity style={styles.placeholderButton}><Text>Select Image (Not Functional)</Text></TouchableOpacity>

                <Text style={styles.label}>Location</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Street"
                    value={location.street}
                    onChangeText={(text) => setLocation({ ...location, street: text })}
                />

                <TextInput
                    style={styles.input}
                    placeholder="City"
                    value={location.city}
                    onChangeText={(text) => setLocation({ ...location, city: text })}
                />

                <TextInput
                    style={styles.input}
                    placeholder="State"
                    value={location.state}
                    onChangeText={(text) => setLocation({ ...location, state: text })}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Country"
                    value={location.country}
                    onChangeText={(text) => setLocation({ ...location, country: text })}
                />

                <TouchableOpacity style={styles.placeholderButton} onPress={() => { }}>
                    <Text>Use Current Location (via Map)</Text>
                </TouchableOpacity>


                <Text style={styles.label}>Price</Text>
                <TextInput
                    style={styles.input}
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="decimal-pad"
                />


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

                <Text style={styles.label}>Pickup Date & Time</Text>

                <TouchableOpacity style={styles.button} onPress={() => openPicker("start")}>
                    <Text>{timeSlot.start ? `Start: ${timeSlot.start.toLocaleString()}` : "Select Start Date & Time"}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.button} onPress={() => openPicker("end")}>
                    <Text>{timeSlot.end ? `End: ${timeSlot.end.toLocaleString()}` : "Select End Date & Time"}</Text>
                </TouchableOpacity>

                <Text style={[styles.label, { marginTop: 0 }]}>Repeat</Text>
                <DropDownPicker
                    open={repeatOpen}
                    value={repeatValue}
                    items={repeatItems}
                    setOpen={setRepeatOpen}
                    setValue={setRepeatValue}
                    setItems={setRepeatItems}
                    style={{ marginTop: 8 }}
                    listMode="SCROLLVIEW"
                    zIndex={900}
                    dropDownDirection="TOP"

                />

                <DateTimePickerModal isVisible={showDatePicker} mode='datetime' onConfirm={handleConfirm} onCancel={() => setShowDatePicker(false)} minimumDate={new Date} />
                <Spacer size={50} />
                <Button title='Update Product' onPress={() => navigation.goBack()} mode='green' />
                <Spacer size={5} />
                <Button title='Delete Product' onPress={() => navigation.goBack()} mode='red' />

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
    button: {
        padding: 12,
        backgroundColor: "#f0f0f0",
        borderRadius: 8,
        marginBottom: 10,
    },


});

export default SellerProductDetails;