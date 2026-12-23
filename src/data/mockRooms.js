const daysFromNow = (days) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

export const initialRooms = [
  {
    id: "room-1",
    title: "Sunlit Studio with Balcony & Kitchenette",
    area: "Cau Giay",
    address: "Lane 122 Doan Ke Thien, Mai Dich, Cau Giay, Hanoi",
    price: 3200000,
    size: 28,
    amenities: ["Air Conditioning", "Wi-Fi", "Private Bathroom", "Washing Machine", "Balcony", "Motorbike Parking", "Fingerprint Lock"],
    description: "Quiet, newly furnished studio apartment only 5 minutes walk from National University and Hanoi Pedagogical University. Full natural light with large windows, private bathroom, high-speed fiber Wi-Fi, and convenient self-service laundry area on rooftop.",
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0912345678",
    ownerId: "landlord-demo",
    listingFee: 50000,
    durationDays: 30,
    paymentStatus: "paid",
    paymentMethod: "vietqr",
    paymentTxCode: "TT-LIST-1001",
    approvedAt: daysFromNow(-6),
    expiresAt: daysFromNow(24),
    renewalCount: 0,
    refund: null,
    rejectionReason: null,
    status: "published",
    hidden: false,
    createdAt: "2026-11-01T08:00:00Z"
  },
  {
    id: "room-2",
    title: "Cozy Mezzanine Loft near University of Science",
    area: "Thanh Xuan",
    address: "334 Nguyen Trai, Thanh Xuan Trung, Thanh Xuan, Hanoi",
    price: 2500000,
    size: 22,
    amenities: ["Air Conditioning", "Wi-Fi", "Mezzanine", "Refrigerator", "Cooking Allowed", "24/7 Security"],
    description: "Spacious high-ceiling loft with wooden stairs and mezzanine bed. Clean, safe security with digital door keypad. Easy commute to HUS, USSH, and Hanoi University via Metro line 2A.",
    images: [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0987654321",
    ownerId: "landlord-demo",
    listingFee: 50000,
    durationDays: 30,
    paymentStatus: "paid",
    paymentMethod: "momo",
    paymentTxCode: "TT-LIST-1002",
    approvedAt: daysFromNow(-27),
    expiresAt: daysFromNow(3),
    renewalCount: 0,
    refund: null,
    rejectionReason: null,
    status: "published",
    hidden: false,
    createdAt: "2026-11-02T10:15:00Z"
  },
  {
    id: "room-3",
    title: "Modern 1-Bedroom Serviced Flat with Elevator",
    area: "Dong Da",
    address: "Lane 97 Thai Thinh, Thinh Quang, Dong Da, Hanoi",
    price: 4500000,
    size: 35,
    amenities: ["Air Conditioning", "Wi-Fi", "Elevator", "Private Bathroom", "Washing Machine", "Kitchenette", "Balcony", "Security Camera"],
    description: "High-spec serviced apartment in central Dong Da. Fully equipped with inverter AC, Smart TV, kitchen with induction stove, and modern bathroom with glass shower. Weekly common area cleaning included.",
    images: [
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1502005229762-ee1b2b8100ff?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0904123890",
    status: "published",
    hidden: false,
    createdAt: "2026-11-03T14:20:00Z"
  },
  {
    id: "room-4",
    title: "Affordable Budget Room near Academy of Journalism",
    area: "Cau Giay",
    address: "26 Nguyen Phong Sac, Dich Vong Hau, Cau Giay, Hanoi",
    price: 1800000,
    size: 18,
    amenities: ["Wi-Fi", "Motorbike Parking", "Cooking Allowed", "Shared Bathroom", "No Curfew"],
    description: "Economical and tidy room ideal for budget-conscious students. Well-ventilated window, separate electric meter, stable fiber internet, peaceful residential alley with friendly neighbors.",
    images: [
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0934567890",
    status: "published",
    hidden: false,
    createdAt: "2026-11-04T09:00:00Z"
  },
  {
    id: "room-5",
    title: "Spacious Master Room in Keangnam Area",
    area: "Nam Tu Liem",
    address: "Lane 52 Me Tri Ha, Nam Tu Liem, Hanoi",
    price: 3800000,
    size: 32,
    amenities: ["Air Conditioning", "Wi-Fi", "Private Bathroom", "Bathtub", "Balcony", "Gym Access", "Fingerprint Lock"],
    description: "Spacious master bedroom inside a 3-bedroom villa townhouse. Bright corner room with huge windows, premium wooden floor, modern bathtub, and private terrace. Close to Keangnam Landmark 72 and The Garden Mall.",
    images: [
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1540518614846-7ede433c4550?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0971239999",
    status: "published",
    hidden: false,
    createdAt: "2026-11-05T11:45:00Z"
  },
  {
    id: "room-6",
    title: "Chic Minimalist Room near West Lake Breeze",
    area: "Tay Ho",
    address: "68 Tu Hoa, Quang An, Tay Ho, Hanoi",
    price: 5200000,
    size: 30,
    amenities: ["Air Conditioning", "Wi-Fi", "Balcony", "Lake View", "Kitchenette", "Private Bathroom", "Cleaning Service"],
    description: "Enjoy peaceful West Lake living in a boutique expat-friendly residential building. 2-minute walk to the lakeside cafes, fully equipped kitchenette, bright Scandinavian aesthetic.",
    images: [
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0945678123",
    status: "published",
    hidden: false,
    createdAt: "2026-11-06T16:00:00Z"
  },
  {
    id: "room-7",
    title: "Bright Room in Ha Dong New Urban Zone",
    area: "Ha Dong",
    address: "Van Phu Urban Area, Ha Dong, Hanoi",
    price: 2200000,
    size: 24,
    amenities: ["Air Conditioning", "Wi-Fi", "Washing Machine", "Elevator", "Security Camera", "Motorbike Parking"],
    description: "Safe, green, and spacious living environment right next to the elevated Metro station. Wide street, easy parking, modern building with 24/7 camera surveillance.",
    images: [
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0968991122",
    status: "published",
    hidden: false,
    createdAt: "2026-11-07T12:00:00Z"
  },
  {
    id: "room-8",
    title: "Central Room near Bach Khoa & Kinh Te Quoc Dan",
    area: "Hai Ba Trung",
    address: "Lane 204 Tran Dai Nghia, Hai Ba Trung, Hanoi",
    price: 2800000,
    size: 25,
    amenities: ["Air Conditioning", "Wi-Fi", "Private Bathroom", "Cooking Allowed", "No Curfew", "Fingerprint Lock"],
    description: "Prime spot for students of HUST, NEU, and NUCE. Surrounded by affordable eateries, study cafes, and bus lines. Fully tiled private bathroom and sunny clothes-drying area.",
    images: [
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0918776655",
    status: "published",
    hidden: false,
    createdAt: "2026-11-08T09:30:00Z"
  },
  // Pending approval rooms for Admin workflow testing
  {
    id: "room-9",
    title: "[Pending Review] Modern 2BR Split Apartment",
    area: "Dong Da",
    address: "88 Hao Nam, O Cho Dua, Dong Da, Hanoi",
    price: 3600000,
    size: 30,
    amenities: ["Air Conditioning", "Wi-Fi", "Balcony", "Kitchenette"],
    description: "Newly submitted listing by landlord Mr. Tuan. Waiting for admin verification before appearing on public discovery list.",
    images: [
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0933221100",
    ownerId: "landlord-demo",
    listingFee: 50000,
    durationDays: 30,
    paymentStatus: "paid",
    paymentMethod: "vietqr",
    paymentTxCode: "TT-LIST-1009",
    approvedAt: null,
    expiresAt: null,
    renewalCount: 0,
    refund: null,
    rejectionReason: null,
    status: "pending",
    hidden: false,
    createdAt: "2026-11-10T15:00:00Z"
  },
  {
    id: "room-10",
    title: "[Pending Review] Studio Loft with Green Terrace",
    area: "Cau Giay",
    address: "18 Duy Tan, Dich Vong Hau, Cau Giay, Hanoi",
    price: 4200000,
    size: 34,
    amenities: ["Air Conditioning", "Wi-Fi", "Elevator", "Terrace", "Private Bathroom"],
    description: "Luxury student loft with panoramic glass doors and outdoor rooftop garden. Waiting for admin inspection.",
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0977889900",
    ownerId: "landlord-demo",
    listingFee: 50000,
    durationDays: 30,
    paymentStatus: "paid",
    paymentMethod: "bank-transfer",
    paymentTxCode: "TT-LIST-1010",
    approvedAt: null,
    expiresAt: null,
    renewalCount: 0,
    refund: null,
    rejectionReason: null,
    status: "pending",
    hidden: false,
    createdAt: "2026-11-11T10:00:00Z"
  },
  // Expired listing owned by landlord-demo (hidden from public, ready for renewal)
  {
    id: "room-11",
    title: "Sunny Studio near My Dinh Station",
    area: "Nam Tu Liem",
    address: "24 Ham Nghi, Cau Dien, Nam Tu Liem, Hanoi",
    price: 3400000,
    size: 27,
    amenities: ["Air Conditioning", "Wi-Fi", "Private Bathroom", "Elevator", "Balcony"],
    description: "Bright studio apartment 5 minutes from My Dinh bus station and local cafes. Renew to put this listing back on public search.",
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0912345678",
    ownerId: "landlord-demo",
    listingFee: 50000,
    durationDays: 30,
    paymentStatus: "paid",
    paymentMethod: "vietqr",
    paymentTxCode: "TT-LIST-1011",
    approvedAt: daysFromNow(-35),
    expiresAt: daysFromNow(-5),
    renewalCount: 0,
    refund: null,
    rejectionReason: null,
    status: "published",
    hidden: false,
    createdAt: daysFromNow(-36)
  },
  // Rejected listing owned by landlord-demo with simulated 24h refund processing
  {
    id: "room-12",
    title: "Compact Room on Chua Boc Street",
    area: "Dong Da",
    address: "Chua Boc, Trung Liet, Dong Da, Hanoi",
    price: 2100000,
    size: 19,
    amenities: ["Wi-Fi", "Air Conditioning", "Motorbike Parking"],
    description: "Small tidy room close to Banking Academy and local shops.",
    images: [
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1000&q=80"
    ],
    contactPhone: "0912345678",
    ownerId: "landlord-demo",
    listingFee: 50000,
    durationDays: 30,
    paymentStatus: "paid",
    paymentMethod: "momo",
    paymentTxCode: "TT-LIST-1012",
    approvedAt: null,
    expiresAt: null,
    rejectedAt: daysFromNow(-0.2),
    rejectionReason: "Listing photos were unclear and missing exact street number.",
    refund: {
      amount: 50000,
      status: "processing",
      requestedAt: daysFromNow(-0.2),
      etaAt: daysFromNow(0.8),
      txCode: "RF-LIST-1012"
    },
    status: "rejected",
    hidden: false,
    createdAt: daysFromNow(-0.5)
  }
];
