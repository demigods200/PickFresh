import moment from "moment";
import { Alert } from "react-native";

const convertToUrl = (filePath: string): string => {
  const cleanPath = filePath.trim().replace(/^["']|["']$/g, '');
  
  // If it's the default product image, return a placeholder
  if (cleanPath === 'default-product-image') {
    return 'https://via.placeholder.com/300x200?text=Product+Image';
  }
  
  // If it's already a valid URL, return as is
  if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
    return cleanPath;
  }
  
  // Only convert server file paths to full URLs
  const parts = cleanPath.split(/[/\\]+/);
  return `https://pickfresh.ngrok.app/uploads/${parts[parts.length - 1]}`;
};

const comingSoon = () => {
  Alert.alert('Oops!','Still ripening… check back soon!')
}

function getPickupWeekdays(repeatType: string, startDateStr: string, customDates = []) {
  const momentDate = moment(startDateStr, 'YYYY-MM-DD'); // Assumes ISO format
  const weekdaysSet = new Set();

  switch (repeatType) {
    case "One-time":
      weekdaysSet.add(momentDate.format('ddd'));
      break;

    case "Daily":
      ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach(d => weekdaysSet.add(d));
      break;

    case "Every Other Day":
       for (let i = 0; weekdaysSet.size < 5; i += 2) {
      const pickupDay = momentDate.clone().add(i, 'days').format('ddd');
      weekdaysSet.add(pickupDay);
    }
      break;

    case "Weekends Only":
      weekdaysSet.add("Sat");
      weekdaysSet.add("Sun");
      break;

    case "Weekly":
      weekdaysSet.add(momentDate.format('ddd'));
      break;

    case "Custom Dates":
      customDates.forEach(dateStr => {
        weekdaysSet.add(moment(dateStr, 'YYYY-MM-DD').format('ddd'));
      });
      break;

    default:
      console.warn("Unknown repeat type:", repeatType);
  }

  // Sort by weekday order (Mon-Sun)
  if(repeatType === 'Every Other Day'){
    return Array.from(weekdaysSet) 
  }
  const weekdayOrder = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const sorted = Array.from(weekdaysSet).sort((a, b) => 
    weekdayOrder.indexOf(a) - weekdayOrder.indexOf(b)
  );

  return sorted.join(', ');
}

export default {
    convertToUrl,
    comingSoon,
    getPickupWeekdays
}