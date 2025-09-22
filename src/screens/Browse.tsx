import { useQuery } from '@apollo/client';
import Slider from '@react-native-community/slider';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import axios from "axios";
import moment from 'moment';
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Image, ImageSourcePropType, Modal, PermissionsAndroid, Platform, Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import Geolocation from 'react-native-geolocation-service';
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import products from '../api/gaphql/queries/products';
import { NoMatches, ProductItem, Spacer } from "../components/atoms";
import functions from '../functions';
import useUserStore from "../store/userStore";
import { config } from "../themes/_config";
import { BrowseScreenProps } from "../types/navigation";
import { checkEssentialUserInfo, getMissingEssentialFields } from "../utils/validation/profileValidation";

type ProductType = {
  name: string;
  type: string;
  address: string;
  numberOfRates: number;
  rating: number;
  quantity: number;
  seller: string;
  size: string;
  unit: string;
  price: number;
  image: ImageSourcePropType | null;
}

type ProductItemType = {
  __typename?: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipcode: string;
    country: string;
  } | null;
  bagsAvailable: number;
  category: string;
  createdAt: string;
  description: string;
  id: string;
  name: string;
  photos: any | null;
  pickupSchedule: {
    __typename: string;
    date: string;
    endTime: string;
    startTime: string;
    repeat: string
  } | null
  price: number;
  quantity: number;
  seller: string;
  size: string;
  subCategory: string;
  type: string;
  unit: string;
  updatedAt: string;
  variety: string | "";
}


const pickUpDayOptions = ["Today", "Tomorrow"];
const categoryOptions = [
  { label: 'Citrus (Lemon, Oranges, Limes, and more)', value: 'citrus' },
  { label: 'Pome (Apples, Pears, Quinces)', value: 'pome' },
  { label: 'Stone (Peaches, Nectarines, Plums, and more)', value: 'stone' },
  { label: 'Tropical and Subtropical (Avocados, Mangoes, Papayas, and more)', value: 'tropical' }
];

const Browse = ({ navigation }: BrowseScreenProps) => {


  const route = useRoute();

  const { data: productsData, loading, error, refetch, variables } = useQuery(products.GET_PRODUCTS, {
    errorPolicy: 'all'
  })
  const [browseProducts, setProducts] = useState<ProductItemType[]>([])
  const { user } = useUserStore()

  // Handle product click with validation
  const handleProductClick = (item: ProductItemType) => {
    console.log('🔍 Browse: User data for validation:', user);
    
    if (!checkEssentialUserInfo(user)) {
      const missingFields = getMissingEssentialFields(user);
      console.log('❌ Browse: Missing fields:', missingFields);
      Alert.alert(
        'Profile Incomplete',
        `Please complete your profile first. Missing: ${missingFields.join(', ')}.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Complete Profile', onPress: () => {
            console.log('🚀 Browse: Navigating to Profile tab');
            // Navigate to ProfileStack tab (this will switch to Profile tab)
            navigation.navigate('ProfileStack');
            console.log('✅ Browse: Navigation to Profile tab completed');
          }}
        ]
      );
      return;
    }
    
    console.log('✅ Browse: User validation passed, navigating to ProductDetails');
    // If validation passes, navigate to ProductDetails
    navigation.navigate('ProductDetails', { item: item });
  };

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
      setRegion({
        latitude,
        longitude,
        latitudeDelta: 0.07,
        longitudeDelta: 0.07
      })
    };

    const onLocationError = (error) => {
      console.error('Geolocation error:', error);
      Alert.alert('Error', 'Unable to get your current location.');
    };

    requestLocationPermission();
  }, []);



  useEffect(() => {
    if (productsData?.products) {
      setProducts(productsData.products)
    }
  }, [productsData])

  useFocusEffect(
    useCallback(() => {
      
      const refreshData = async () => {
        const result = await refetch();
        if (result.data?.products) {
          setProducts(result.data.products);
        } else {
          console.error('No products found in the response');
        }
      };
      refreshData();
      
    }, [])
  );


  const tabs = [
    {
      label: 'List',
      id: 'list',
    },
    {
      label: 'Map',
      id: 'map',
    }
  ]

  const getCoordinates = async (address: string) => {

    const apiKey = "AIzaSyDzHyPGPiyk71S9NJl1t6TL06nSuacAATw"
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;

    try {
      const response = await axios.get(url);
      if (response.data.status === 'OK') {
        const { lat, lng } = response.data.results[0].geometry.location;
        return { latitude: lat, longitude: lng };
      } else {
        console.warn('Geocoding failed:', response.data.status);
        return null;
      }

    } catch (error) {
      console.error('Error fetching coordinates:', error);
      return null;
    }

  }

  const [region, setRegion] = useState({
    latitude: 0,
    longitude: 0,
    latitudeDelta: 0.07,
    longitudeDelta: 0.07,
  })

  const [activeTab, setActiveTab] = useState(tabs[0].id);

  const [filterVisible, setFilterVisible] = useState<boolean>(false)
  const [query, setQuery] = useState('');
  const [markers, setMarkers] = useState<{ id: number; image: ImageSourcePropType; name: string; seller: string; coordinates: { latitude: any; longitude: any; } }[]>([]);
  const getAllCoordinates = async (dataArray: ProductItemType[]) => {

    const markersArray: {
      id: number;
      image: string;
      name: string;
      seller: string;
      coordinates: any;
      details: ProductItemType
    }[] = [];

    // Group products by address to handle overlapping markers
    const addressGroups = new Map<string, ProductItemType[]>();

    for (let index = 0; index < dataArray.length; index++) {
      const item = dataArray[index];
      const addressParts = [
        item?.address?.street,
        item?.address?.city,
        item?.address?.state,
        item?.address?.zipcode,
        item?.address?.country
      ].filter(Boolean);

      const address = addressParts.join(', ');
      
      if (!addressGroups.has(address)) {
        addressGroups.set(address, []);
      }
      addressGroups.get(address)!.push(item);
    }

    // Process each address group
    for (const [address, items] of addressGroups) {
      const coords = await getCoordinates(address);
      
      if (coords) {
        if (items.length === 1) {
          // Single item at this address
          markersArray.push({
            id: markersArray.length,
            image: functions.convertToUrl(items[0].photos[0]),
            name: items[0].name,
            seller: items[0].seller,
            coordinates: coords,
            details: items[0]
          });
        } else {
          // Multiple items at same address - spread them out in a circle
          const radius = 0.001; // Small radius to spread markers
          const angleStep = (2 * Math.PI) / items.length;
          
          items.forEach((item, itemIndex) => {
            const angle = itemIndex * angleStep;
            const offsetLat = radius * Math.cos(angle);
            const offsetLng = radius * Math.sin(angle);
            
            markersArray.push({
              id: markersArray.length,
              image: functions.convertToUrl(item.photos[0]),
              name: item.name,
              seller: item.seller,
              coordinates: {
                latitude: coords.latitude + offsetLat,
                longitude: coords.longitude + offsetLng
              },
              details: item
            });
          });
        }
      }
    }

    return markersArray;
  };

  const [inputs, setInputs] = useState({
    Type: '',
    Location: '',
  });
  const [showSoldOut, setShowSoldOut] = useState(false);
  const [pickupDay, setPickupDay] = useState<string | null>(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [category, setCategory] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState<number>(0);
  const [maxPriceState, setMaxPriceState] = useState<number>(0);
  const [distanceFilter, setDistanceFilter] = useState<number>(0);
  const [distanceFilterState, setDistanceFilterState] = useState<number>(0);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [timeMode, setTimeMode] = useState<'start' | 'end' | null>(null);
  const [isTimePickerVisible, setTimePickerVisible] = useState<boolean>(false);

  const mapRef = useRef<MapView>(null);
  useEffect(() => {
    if (activeTab === 'map' && region.latitude !== 0 && mapRef.current) {
      mapRef.current.animateToRegion(region, 1000);
    }
  }, [activeTab, region]);

  const handleInputChange = (key: 'Type' | 'Location', value: string) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const [hasFilterApplied, setHasFilterApplied] = useState<boolean>(false)

  const handleApplyFilter = () => {
    if (showSoldOut || category || pickupDay || maxPrice > 0 || distanceFilter > 0 || startTime || endTime) {
      setHasFilterApplied(true)
    } else {
      setHasFilterApplied(false)
    }
    setMaxPrice(maxPriceState)
    setDistanceFilter(distanceFilterState)
    setFilterVisible(false)
  }


  const getRegionForCoordinates = (points) => {
    if (points.length === 0) return null;

    let minLat = points[0].coordinates.latitude;
    let maxLat = points[0].coordinates.latitude;
    let minLng = points[0].coordinates.longitude;
    let maxLng = points[0].coordinates.longitude;

    points.forEach(point => {
      const { latitude, longitude } = point.coordinates;

      minLat = Math.min(minLat, latitude);
      maxLat = Math.max(maxLat, latitude);
      minLng = Math.min(minLng, longitude);
      maxLng = Math.max(maxLng, longitude);
    });

    const latitude = (minLat + maxLat) / 2;
    const longitude = (minLng + maxLng) / 2;

    const latitudeDelta = (maxLat - minLat) * 1.5 || 0.01; // fallback delta
    const longitudeDelta = (maxLng - minLng) * 1.5 || 0.01;

    return {
      latitude,
      longitude,
      latitudeDelta,
      longitudeDelta
    };
  };

  const handleTimeConfirm = (selectedTime: Date) => {
    if (timeMode === 'start') {
      setStartTime(selectedTime);
    } else {
      setEndTime(selectedTime);
    }
    setTimePickerVisible(false);
  };





  useEffect(() => {
    const fetchCoordinates = async () => {
      try {
        if (browseProducts.length > 0) {
          const coordsList = await getAllCoordinates(browseProducts)

          setMarkers(coordsList)

          // const region = getRegionForCoordinates(coordsList);
          // if (region) {
          //   setRegion(region);
          // }

        }

      } catch (error) {
        console.error('Error fetching coordinates:', error);
      }
    }


    fetchCoordinates();
  }, [browseProducts])

  const handleClearFilters = () => {
    setShowSoldOut(false);
    setPickupDay(null);
    setCategory(null);
    setMaxPrice(0);
    setDistanceFilter(0)
    setStartTime(null);
    setEndTime(null);
  }

  useEffect(() => {
    
  }, [region])



  const renderSearch = () => {
    return (
      <View
        style={styles.searchContainer}
      >
        <MIcons name="magnify" size={20} color="#888" />
        <TextInput
          style={styles.searchTextInput}
          placeholder="Search"
          placeholderTextColor="#888"
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <MIcons name="close" size={20} color="#888" />
          </TouchableOpacity>
        )}
      </View>
    )
  }


  const CustomMarker = ({ image }: { image?: ImageSourcePropType; }) => {

    const fruitImage = { uri: image as string }

    console.log(fruitImage);
    const defaultImage = require('../images/default.png')
    return (

      <View style={styles.markerContainer}>
        <Image source={image ? fruitImage : defaultImage} style={styles.markerImage} />
      </View>

    );
  };


  const renderMap = () => {

    const filteredProducts = browseProducts.filter((product) =>
      product.name.toLowerCase().includes(query.toLowerCase())
    );

    const isRegionReady = region.latitude !== 0 && region.longitude !== 0;
    if (!isRegionReady) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={config.colors.background} />
        </View>
      );
    }

    
    return filteredProducts.length === 0 ? (
      <NoMatches />
    ) : (
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={region}
        zoomControlEnabled={true}
        zoomEnabled={true}
        ref={mapRef}
      >

        <Marker
          coordinate={{
            latitude: region.latitude,
            longitude: region.longitude
          }}
          title="You are here"
          description="Your current location"
          pinColor="blue" // makes it visually distinct
        />

        {markers.map((item, index) => {
          return (
            <Marker
              key={`marker-${item.details.id}-${item.coordinates.latitude}-${item.coordinates.longitude}-${index}`}
              coordinate={{ latitude: item.coordinates.latitude, longitude: item.coordinates.longitude }}
              onPress={() => {
                handleProductClick(item.details)
              }}
            >
              <CustomMarker image={item.image} />

            </Marker>
          )
        })}

      </MapView>
    )
  }

  const renderListItem = ({ item, index }: { item: ProductItemType; index: number }) => {
    return (
      <ProductItem
        title={item.name}
        seller={item.seller}
        price={item.price}
        quantity={item.quantity}
        unit={item.unit}
        image={item.photos}
        location={item.address}
        favorite={false}
        size={item.size}
        onPress={() => handleProductClick(item)}
        type={item.type}
        numberOfRates={0}
        rating={0}
        variety={item.variety}
      />

    )
  }

  const renderList = () => {
    const filteredProducts = browseProducts.filter((product) =>
      product.name.toLowerCase().includes(query.toLowerCase())
    );
    return filteredProducts.length === 0 ? (
      <NoMatches />
    ) : (
      <View style={styles.listContainer}>
        <FlatList
          data={filteredProducts}
          renderItem={renderListItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }} />
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerCont}>
        {renderSearch()}
        {/* <TouchableOpacity style={{ marginLeft: 10 }} onPress={() => setFilterVisible(true)}> */}
        <TouchableOpacity style={{ marginLeft: 10 }} onPress={() => functions.comingSoon()}>
          <MIcons name="tune-variant" size={25} color={'black'} />
          {hasFilterApplied && <View style={styles.redDot} />}
        </TouchableOpacity>
      </View>
      
      {/* TEMPORARY TEST BUTTON - Remove after demo */}
      <TouchableOpacity 
        style={{ 
          backgroundColor: '#FF6B6B', 
          padding: 10, 
          margin: 10, 
          borderRadius: 8, 
          alignItems: 'center' 
        }} 
        onPress={() => navigation.navigate('SellerProfile', { id: 'Blood Orange' })}
      >
        <Text style={{ color: 'white', fontWeight: 'bold' }}>
          🧪 TEST: Show SellerProfile Screen
        </Text>
      </TouchableOpacity>
      
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={config.colors.background} />
        </View>
      ) :
        <>
          <View style={{ flexDirection: 'row' }}>
            {tabs.map((tab) => {
              return (
                <TouchableOpacity style={{ flex: 1, borderColor: activeTab === tab.id ? config.colors.background : config.colors.darkGray, borderWidth: StyleSheet.hairlineWidth, padding: 10, alignContent: 'center', backgroundColor: activeTab === tab.id ? config.colors.background : config.colors.lightGray }} onPress={() => setActiveTab(tab.id)} key={tab.id}>
                  <Text style={{ textAlign: 'center', fontWeight: 'bold', color: activeTab === tab.id ? 'white' : config.colors.background }}>{tab.label}</Text>
                </TouchableOpacity>
              )
            })}
          </View>
          <Spacer size={20} />
          <View style={{ flex: 1 }}>
            <View style={{ display: activeTab === 'map' ? 'flex' : 'none', flex: 1 }}>
              {renderMap()}
            </View>
            <View style={{ display: activeTab === 'list' ? 'flex' : 'none', flex: 1 }}>
              {renderList()}
            </View>
          </View>
        </>}

      <Modal visible={filterVisible} transparent animationType="slide" onRequestClose={() => setFilterVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Tab Switcher */}
            <TouchableOpacity onPress={() => setShowSoldOut(!showSoldOut)}>
              <View style={{ flexDirection: 'row', marginBottom: 15, alignItems: 'center' }}>
                <Text style={[styles.tabText, { width: '45%', fontSize: 16, color: config.colors.background }]}>Show Sold Out</Text>
                <MIcons name={showSoldOut ? "checkbox-marked-outline" : "checkbox-blank-outline"} size={25} color={config.colors.background} />
              </View>
            </TouchableOpacity>
            <View>
              <Text style={[styles.tabText, { color: config.colors.background, fontSize: 16, marginBottom: 5 }]}>Pick up day</Text>
              <View style={styles.tabContainer}>
                {pickUpDayOptions.map((tab) => (
                  <TouchableOpacity
                    key={tab}
                    style={[
                      styles.tabButton,
                      pickupDay === tab && styles.activeTabButton,
                    ]}
                    onPress={() => setPickupDay(tab)}
                  >
                    <Text style={styles.tabText}>{tab}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <Text style={[styles.tabText, { color: config.colors.background, fontSize: 16, marginBottom: 5 }]}>Pick up time</Text>
            <View style={[styles.tabContainer, { marginBottom: 10 }]}>
              <TouchableOpacity style={[styles.tabButton, styles.activeTabButton]} onPress={() => {
                setTimeMode('start');
                setTimePickerVisible(true);
              }}>
                <Text style={styles.tabText}> {startTime ? moment(startTime).format('h:mm A') : 'Choose Start Time'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.tabContainer}>
              <TouchableOpacity style={[styles.tabButton, styles.activeTabButton]} onPress={() => {
                setTimeMode('end');
                setTimePickerVisible(true);
              }}>
                <Text style={styles.tabText}> {endTime ? moment(endTime).format('h:mm A') : 'Choose End Time'}</Text>
              </TouchableOpacity>

            </View>
            <View style={{ marginBottom: 20 }}>
              <Text style={[styles.tabText, { color: config.colors.background, fontSize: 16, marginBottom: 5 }]}>Category</Text>
              <DropDownPicker
                open={categoryOpen}
                setOpen={(open) => {
                  setCategoryOpen(open);
                }}
                value={category}
                setValue={setCategory}
                items={categoryOptions}
                zIndex={900}
                listMode="SCROLLVIEW"
                style={{ borderColor: config.colors.darkGray }}
                itemKey={'value'}
              />
            </View>
            <View style={{ marginBottom: 20 }}>
              <Text style={[styles.tabText, { color: config.colors.background, fontSize: 16, marginBottom: 5 }]}>{`Price Range: $${maxPriceState}`}</Text>
              <Slider style={{ width: '100%', height: 40 }}
                minimumValue={0}
                maximumValue={100}
                step={10}
                value={maxPrice || 0}
                onValueChange={(value) => setMaxPriceState(value)}
                minimumTrackTintColor="#4CAF50"
                maximumTrackTintColor="#ddd"
                thumbTintColor="#4CAF50"
              />
            </View>
            <View style={{ marginBottom: 20 }}>
              <Text style={[styles.tabText, { color: config.colors.background, fontSize: 16, marginBottom: 5 }]}>{`Distance: ${distanceFilterState} miles`}</Text>
              <Slider style={{ width: '100%', height: 40 }}
                minimumValue={0}
                maximumValue={100}
                step={10}
                value={distanceFilter || 0}
                onValueChange={(value) => setDistanceFilterState(value)}
                minimumTrackTintColor="#4CAF50"
                maximumTrackTintColor="#ddd"
                thumbTintColor="#4CAF50"
              />
            </View>


            {/* Apply Button */}
            <Pressable style={styles.closeButton} onPress={handleApplyFilter}>
              <Text style={styles.closeText}>Apply Filter</Text>
            </Pressable>
            <Spacer size={5} />
            <Pressable style={styles.closeButton} onPress={handleClearFilters}>
              <Text style={styles.closeText}>Clear Filter</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <DateTimePickerModal
        isVisible={isTimePickerVisible}
        mode={"time"}
        date={new Date()}
        onConfirm={handleTimeConfirm}
        onCancel={() => setTimePickerVisible(false)}
        is24Hour={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, //the container will fill the whole screen.
    paddingHorizontal: 15,
    marginTop: 30,
  },
  map: {
    height: '80%',
    width: '100%',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flex: 1
  },
  searchTextInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  headerCont: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 10
  },
  listContainer: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    width: 40,
    height: 40,
  },
  markerImage: {
    width: 60,
    height: 60,
    borderRadius: 5,
    resizeMode: 'cover',
    borderWidth: 2,
    borderColor: '#fff',
  },
  filterButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  filterText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: '#000000aa',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#eee',
    alignItems: 'center',
    marginRight: 4,
    borderRadius: 6,
  },
  activeTabButton: {
    backgroundColor: '#4CAF50',
  },
  tabText: {
    color: '#000',
    fontWeight: 'bold',
  },
  inputContainer: {
    marginBottom: 20,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  closeButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  redDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'red',
    position: 'absolute',
    top: 0,
    right: 0
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  clearButton: {
    position: 'absolute',
    right: 10,
    top: 10,
    zIndex: 1,
  },
  clearText: {
    fontSize: 18,
    color: '#888',
  },
});
export default Browse;
