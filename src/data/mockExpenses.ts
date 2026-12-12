import { Expense, QuickAddPreset } from '@/types/expense';

export const QUICK_ADD_PRESETS: QuickAddPreset[] = [
  {
    id: 'preset-breakfast',
    title: 'Ăn sáng',
    shortAmount: '25k',
    amount: 25_000,
    category: 'food',
    icon: 'sunny-outline',
  },
  {
    id: 'preset-lunch',
    title: 'Cơm trưa',
    shortAmount: '40k',
    amount: 40_000,
    category: 'food',
    icon: 'restaurant-outline',
  },
  {
    id: 'preset-coffee',
    title: 'Cà phê',
    shortAmount: '35k',
    amount: 35_000,
    category: 'drink',
    icon: 'cafe-outline',
  },
  {
    id: 'preset-parking',
    title: 'Gửi xe',
    shortAmount: '5k',
    amount: 5_000,
    category: 'transport',
    icon: 'key-outline',
  },
  {
    id: 'preset-transit',
    title: 'Xe buýt / Metro',
    shortAmount: '10k',
    amount: 10_000,
    category: 'transport',
    icon: 'train-outline',
  },
  {
    id: 'preset-dinner',
    title: 'Ăn tối',
    shortAmount: '45k',
    amount: 45_000,
    category: 'food',
    icon: 'fast-food-outline',
  },
];

export interface SimulatedOcrReceipt {
  title: string;
  amount: number;
  category: Expense['category'];
  merchant: string;
}

export const SIMULATED_OCR_RECEIPTS: SimulatedOcrReceipt[] = [
  {
    title: 'Highlands Coffee - Phin Sữa Đá',
    amount: 39_000,
    category: 'drink',
    merchant: 'Hóa đơn Highlands Coffee',
  },
  {
    title: 'WinMart+ - Trái cây & Sữa tươi',
    amount: 118_000,
    category: 'shopping',
    merchant: 'Biên lai WinMart+',
  },
  {
    title: 'VietQR - Bún bò Huế Đông Ba',
    amount: 55_000,
    category: 'food',
    merchant: 'Ảnh chụp chuyển khoản VietQR',
  },
  {
    title: 'Petrolimex - Đổ xăng RON 95',
    amount: 70_000,
    category: 'transport',
    merchant: 'Hóa đơn xăng dầu Petrolimex',
  },
  {
    title: 'Nhà sách Phương Nam - Sách chuyên ngành',
    amount: 135_000,
    category: 'education',
    merchant: 'Hóa đơn Nhà sách Phương Nam',
  },
];

export const SIMULATED_VOICE_SAMPLES: {
  transcript: string;
  title: string;
  amount: number;
  category: Expense['category'];
}[] = [
  {
    transcript: '“Vừa ăn phở bò tái nạm hết 50 nghìn”',
    title: 'Phở bò tái nạm',
    amount: 50_000,
    category: 'food',
  },
  {
    transcript: '“Đổ xăng xe máy 70 nghìn ở cây xăng”',
    title: 'Đổ xăng xe máy',
    amount: 70_000,
    category: 'transport',
  },
  {
    transcript: '“Uống trà đào cam sả 35 nghìn”',
    title: 'Trà đào cam sả',
    amount: 35_000,
    category: 'drink',
  },
];

/**
 * Generates 18 realistic Vietnamese transactions distributed across the current month,
 * including today & yesterday, showcasing all 4 daily budget heatmap tiers.
 */
export function createInitialMockExpenses(referenceDate: Date = new Date()): Expense[] {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth() + 1;
  const todayDay = referenceDate.getDate();
  const daysInMonth = new Date(year, month, 0).getDate();

  const makeDate = (day: number): string => {
    const clampedDay = Math.min(Math.max(1, day), daysInMonth);
    return `${year}-${String(month).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
  };

  // Anchor recent days to today & yesterday when today >= 12; otherwise spread across days 1..15
  const anchor = todayDay >= 12 ? todayDay : 12;
  const yesterday = Math.max(1, todayDay - 1);

  return [
    // Today (<= 100k -> green mint: 89.000đ)
    {
      id: 'mock-01',
      title: 'Cơm tấm sườn bì chả',
      amount: 45_000,
      category: 'food',
      date: makeDate(todayDay),
      source: 'quick-add',
      createdAt: `${makeDate(todayDay)}T12:15:00.000Z`,
    },
    {
      id: 'mock-02',
      title: 'Cà phê Highland PhinDi',
      amount: 39_000,
      category: 'drink',
      date: makeDate(todayDay),
      source: 'ocr',
      createdAt: `${makeDate(todayDay)}T08:40:00.000Z`,
    },
    {
      id: 'mock-03',
      title: 'Gửi xe máy bãi trường',
      amount: 5_000,
      category: 'transport',
      date: makeDate(todayDay),
      source: 'quick-add',
      createdAt: `${makeDate(todayDay)}T07:50:00.000Z`,
    },

    // Yesterday (100k - 150k -> amber: 125.000đ)
    {
      id: 'mock-04',
      title: 'Đổ xăng RON 95',
      amount: 70_000,
      category: 'transport',
      date: makeDate(yesterday),
      source: 'voice',
      createdAt: `${makeDate(yesterday)}T17:45:00.000Z`,
    },
    {
      id: 'mock-05',
      title: 'Bún chả Hà Nội',
      amount: 40_000,
      category: 'food',
      date: makeDate(yesterday),
      source: 'quick-add',
      createdAt: `${makeDate(yesterday)}T12:10:00.000Z`,
    },
    {
      id: 'mock-06',
      title: 'Vé Metro số 1 Bến Thành - Suối Tiên',
      amount: 15_000,
      category: 'transport',
      date: makeDate(yesterday),
      source: 'quick-add',
      createdAt: `${makeDate(yesterday)}T08:05:00.000Z`,
    },

    // Anchor - 2 (<= 100k -> green mint: 75.000đ)
    {
      id: 'mock-07',
      title: 'Bánh mì ốp la buổi sáng',
      amount: 25_000,
      category: 'food',
      date: makeDate(anchor - 2),
      source: 'quick-add',
      createdAt: `${makeDate(anchor - 2)}T07:30:00.000Z`,
    },
    {
      id: 'mock-08',
      title: 'Hủ tiếu Nam Vang',
      amount: 50_000,
      category: 'food',
      date: makeDate(anchor - 2),
      source: 'manual',
      createdAt: `${makeDate(anchor - 2)}T18:45:00.000Z`,
    },

    // Anchor - 3 (> 150k -> coral red: 255.000đ)
    {
      id: 'mock-09',
      title: 'Mua sách giáo trình & Tài liệu',
      amount: 135_000,
      category: 'education',
      date: makeDate(anchor - 3),
      source: 'ocr',
      createdAt: `${makeDate(anchor - 3)}T15:20:00.000Z`,
    },
    {
      id: 'mock-10',
      title: 'Mua đồ dùng sinh hoạt WinMart',
      amount: 120_000,
      category: 'shopping',
      date: makeDate(anchor - 3),
      source: 'ocr',
      createdAt: `${makeDate(anchor - 3)}T19:10:00.000Z`,
    },

    // Anchor - 4 (<= 100k -> green mint: 65.000đ)
    {
      id: 'mock-11',
      title: 'Cơm gà xối mỡ',
      amount: 40_000,
      category: 'food',
      date: makeDate(anchor - 4),
      source: 'quick-add',
      createdAt: `${makeDate(anchor - 4)}T12:20:00.000Z`,
    },
    {
      id: 'mock-12',
      title: 'Trà sữa Phúc Long',
      amount: 25_000,
      category: 'drink',
      date: makeDate(anchor - 4),
      source: 'quick-add',
      createdAt: `${makeDate(anchor - 4)}T15:00:00.000Z`,
    },

    // Anchor - 6 (100k - 150k -> amber: 130.000đ) (note: anchor - 5 left empty = 0đ neutral day!)
    {
      id: 'mock-13',
      title: 'Gói cước 4G Viettel tháng',
      amount: 90_000,
      category: 'bills',
      date: makeDate(anchor - 6),
      source: 'ocr',
      createdAt: `${makeDate(anchor - 6)}T09:00:00.000Z`,
    },
    {
      id: 'mock-14',
      title: 'Cơm trưa văn phòng',
      amount: 40_000,
      category: 'food',
      date: makeDate(anchor - 6),
      source: 'quick-add',
      createdAt: `${makeDate(anchor - 6)}T12:05:00.000Z`,
    },

    // Anchor - 8 (> 150k -> coral red: 215.000đ)
    {
      id: 'mock-15',
      title: 'Vé xem phim CGV cuối tuần',
      amount: 110_000,
      category: 'entertainment',
      date: makeDate(anchor - 8),
      source: 'ocr',
      createdAt: `${makeDate(anchor - 8)}T20:00:00.000Z`,
    },
    {
      id: 'mock-16',
      title: 'Lẩu nướng cùng bạn bè',
      amount: 105_000,
      category: 'food',
      date: makeDate(anchor - 8),
      source: 'manual',
      createdAt: `${makeDate(anchor - 8)}T18:30:00.000Z`,
    },

    // Anchor - 10 (100k - 150k -> amber: 145.000đ)
    {
      id: 'mock-17',
      title: 'Thanh toán tiền Internet Wifi',
      amount: 110_000,
      category: 'bills',
      date: makeDate(anchor - 10),
      source: 'ocr',
      createdAt: `${makeDate(anchor - 10)}T10:15:00.000Z`,
    },
    {
      id: 'mock-18',
      title: 'Cà phê sữa đá buổi sáng',
      amount: 35_000,
      category: 'drink',
      date: makeDate(anchor - 10),
      source: 'quick-add',
      createdAt: `${makeDate(anchor - 10)}T08:15:00.000Z`,
    },

    // Anchor - 11 (<= 100k -> green mint: 65.000đ)
    {
      id: 'mock-19',
      title: 'Xôi mặn thập cẩm',
      amount: 25_000,
      category: 'food',
      date: makeDate(anchor - 11),
      source: 'quick-add',
      createdAt: `${makeDate(anchor - 11)}T07:25:00.000Z`,
    },
    {
      id: 'mock-20',
      title: 'Phở gà ta buổi tối',
      amount: 40_000,
      category: 'food',
      date: makeDate(anchor - 11),
      source: 'quick-add',
      createdAt: `${makeDate(anchor - 11)}T19:15:00.000Z`,
    },
  ];
}

export const MOCK_EXPENSES: Expense[] = createInitialMockExpenses();
