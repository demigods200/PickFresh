import { StackScreenProps } from "@react-navigation/stack";


export type ApplicationStackParamList = {
    LoginScreen: undefined;
    ResetPassword: undefined;
    Main: undefined
    CreateAccount: undefined;
    Terms: {
        id: string
    };
    Startup: undefined;
}

export type ApplicationScreenProps = StackScreenProps<ApplicationStackParamList>
export type MainTabParamList = {
    DiscoverStack: undefined;
    BrowseStack: undefined;
    FavouritesStack: undefined;
    ProfileStack: undefined;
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
  variety: string;
}

export type ProfileStackParamList = {
    Profile: undefined;
    ProfileSettings: undefined;
    Orders: undefined;
    OrderDetails: {
        id: string;
        status: string;
    },
    OrderFeedback: {
        productId?: string;
        orderId?: string;
    };
    StoreLogin: undefined;
    AccountDetails: undefined;
    StoreProducts: undefined;
    AddProduct: {
        mode?: 'create' | 'edit';
        productId?: string;
    };
    EditDetail: {
        title: string;
        value: string;
        key: string;
        updateUserDetails: (key: string, value: any) => void;
    }
    Terms: {
        id: string
    };
    SellerOrders: undefined;
    SellerOrderDetails: {
        id: string;
        status: string;
    },
    SellerProductDetails: {
        id: string;
    };
    Notifications: undefined;
    ProductDetails: {
        item: ProductItemType;
        isSeller?: boolean;
    };
    Messages: undefined;
    Conversation: {
        name?: string;
    };
    RegisterStore: undefined;
    Payouts: undefined;
}
export type ProfileScreenProps = StackScreenProps<ProfileStackParamList>

export type ProfileApplicationStackParamList = ApplicationStackParamList & ProfileStackParamList


export type DiscoverStackParamList = {
    Discover: undefined;
    PickPage: {
        type: string;
    };
    ProductDetails: {
        item: ProductItemType;
        isSeller?: boolean;
    };
    SellerProfile: {
        id: string
    };
    SellerProducts: {
        id: string
    };
    AddProduct: {
        mode?: 'create' | 'edit';
        productId?: string;
    };
    PayScreen: {
        productId: string;
        sellerId: string;
        name:string;
        variety: string;
        price: number;
        quantity: number;
        unit: string;
        stocks: number;
        size: string;
        image: string;
        pickupSchedule: {
            date: string;
            endTime: string;
            startTime: string;
            repeat: string;
            __typename: string;
        }
    };
    RateExperience: undefined;
     Conversation: {
        name?: string;
    };

}

export type DiscoverScreenProps = StackScreenProps<DiscoverStackParamList>

export type BrowseStackParamList = {
    Browse: undefined;
    ProductDetails: {
        item: ProductItemType;
        isSeller?: boolean;
    };
    SellerProfile: {
        id: string
    };
    SellerProducts: {
        id: string
    };
    AddProduct: {
        mode?: 'create' | 'edit';
        productId?: string;
    };
    PayScreen: {
        productId: string;
        sellerId: string;
        name:string;
        variety: string;
        price: number;
        quantity: number;
        unit: string;
        stocks: number;
        size: string;
        image: string;
        pickupSchedule: {
            date: string;
            endTime: string;
            startTime: string;
            repeat: string;
            __typename: string;
        }
    };
    RateExperience: undefined;
}

export type BrowseScreenProps = StackScreenProps<BrowseStackParamList>


export type FavouritesStackParamsList = {
    Favourites: undefined;
    ProductDetails: {
        item: ProductItemType;
        isSeller?: boolean;
    };
    SellerProfile: {
        id: string
    };
    SellerProducts: {
        id: string
    };
}

export type FavouritesScreenProps = StackScreenProps<FavouritesStackParamsList>