import { ApiError } from "../middlewares/errorHandler.js";

const formatPhone = (phone: string): string => {
  // List of valid Brazilian DDDs
  const validDdds: number[] = [
    11, 12, 13, 14, 15, 16, 17, 18, 19,
    21, 22, 24, 27, 28,
    31, 32, 33, 34, 35, 37, 38,
    41, 42, 43, 44, 45, 46,
    47, 48, 49,
    51, 53, 54, 55,
    61, 62, 63, 64, 65, 66, 67, 68, 69,
    71, 73, 74, 75, 77, 79,
    81, 82, 83, 84, 85, 86, 87, 88, 89,
    91, 92, 93, 94, 95, 96, 97, 98, 99
  ];

  // Remove all non-digit characters
  const cleaned: string = phone.replace(/\D/g, "").replace(/^55/, "");

  // Phone must have 10 (landline) or 11 (mobile) digits
  if (cleaned.length !== 10 && cleaned.length !== 11) {
    throw new ApiError(400, "Invalid phone number length");
  }

  // Extract DDD and check if it's valid
  const ddd: number = parseInt(cleaned.substring(0, 2), 10);
  if (!validDdds.includes(ddd)) {
    throw new ApiError(400, "Invalid phone number DDD");
  }

  if (cleaned.length === 11) {
    // Mobile numbers must start with 9 after the DDD
    if (cleaned[2] !== "9") {
      throw new ApiError(400, "Invalid mobile phone number");
    }
  } else {
    // Landline numbers must start with 2, 3, 4, or 5
    if (!["2", "3", "4", "5"].includes(cleaned.charAt(2))) {
      throw new ApiError(400, "Invalid landline phone number");
    }
  }

  // Return E.164 format (country code + number)
  return "55" + cleaned;
};

export default formatPhone;