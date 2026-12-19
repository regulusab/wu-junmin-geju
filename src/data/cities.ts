export type CityOption = {
  name: string
  aliases: string[]
  longitude: number
  region: '台灣' | '亞洲' | '歐洲' | '美洲' | '大洋洲' | '非洲'
}

export const CITIES: CityOption[] = [
  { name: '台北', aliases: ['臺北', '台北市', '臺北市'], longitude: 121.5654, region: '台灣' },
  { name: '新北', aliases: ['新北市'], longitude: 121.4657, region: '台灣' },
  { name: '基隆', aliases: ['基隆市'], longitude: 121.7419, region: '台灣' },
  { name: '桃園', aliases: ['桃園市'], longitude: 121.301, region: '台灣' },
  { name: '新竹', aliases: ['新竹市', '新竹縣'], longitude: 120.9686, region: '台灣' },
  { name: '苗栗', aliases: ['苗栗縣'], longitude: 120.8214, region: '台灣' },
  { name: '台中', aliases: ['臺中', '台中市', '臺中市'], longitude: 120.6736, region: '台灣' },
  { name: '彰化', aliases: ['彰化縣'], longitude: 120.5161, region: '台灣' },
  { name: '南投', aliases: ['南投縣'], longitude: 120.9876, region: '台灣' },
  { name: '雲林', aliases: ['雲林縣'], longitude: 120.4313, region: '台灣' },
  { name: '嘉義', aliases: ['嘉義市', '嘉義縣'], longitude: 120.4491, region: '台灣' },
  { name: '台南', aliases: ['臺南', '台南市', '臺南市'], longitude: 120.227, region: '台灣' },
  { name: '高雄', aliases: ['高雄市'], longitude: 120.3014, region: '台灣' },
  { name: '屏東', aliases: ['屏東縣'], longitude: 120.488, region: '台灣' },
  { name: '宜蘭', aliases: ['宜蘭縣'], longitude: 121.753, region: '台灣' },
  { name: '花蓮', aliases: ['花蓮縣'], longitude: 121.6015, region: '台灣' },
  { name: '台東', aliases: ['臺東', '台東縣', '臺東縣'], longitude: 121.1444, region: '台灣' },
  { name: '澎湖', aliases: ['澎湖縣'], longitude: 119.5793, region: '台灣' },
  { name: '金門', aliases: ['金門縣'], longitude: 118.3171, region: '台灣' },
  { name: '連江', aliases: ['馬祖'], longitude: 119.951, region: '台灣' },
  { name: '北京', aliases: ['北京市'], longitude: 116.4074, region: '亞洲' },
  { name: '上海', aliases: ['上海市'], longitude: 121.4737, region: '亞洲' },
  { name: '廣州', aliases: ['廣州市'], longitude: 113.2644, region: '亞洲' },
  { name: '深圳', aliases: ['深圳市'], longitude: 114.0579, region: '亞洲' },
  { name: '香港', aliases: ['香港特別行政區'], longitude: 114.1694, region: '亞洲' },
  { name: '澳門', aliases: ['澳門特別行政區'], longitude: 113.5439, region: '亞洲' },
  { name: '東京', aliases: ['Tokyo'], longitude: 139.6917, region: '亞洲' },
  { name: '大阪', aliases: ['Osaka'], longitude: 135.5023, region: '亞洲' },
  { name: '首爾', aliases: ['漢城', 'Seoul'], longitude: 126.978, region: '亞洲' },
  { name: '新加坡', aliases: ['Singapore'], longitude: 103.8198, region: '亞洲' },
  { name: '曼谷', aliases: ['Bangkok'], longitude: 100.5018, region: '亞洲' },
  { name: '吉隆坡', aliases: ['Kuala Lumpur'], longitude: 101.6869, region: '亞洲' },
  { name: '雅加達', aliases: ['Jakarta'], longitude: 106.8456, region: '亞洲' },
  { name: '馬尼拉', aliases: ['Manila'], longitude: 120.9842, region: '亞洲' },
  { name: '河內', aliases: ['Hanoi'], longitude: 105.8342, region: '亞洲' },
  { name: '新德里', aliases: ['德里', 'Delhi'], longitude: 77.209, region: '亞洲' },
  { name: '孟買', aliases: ['Mumbai'], longitude: 72.8777, region: '亞洲' },
  { name: '杜拜', aliases: ['Dubai'], longitude: 55.2708, region: '亞洲' },
  { name: '倫敦', aliases: ['London'], longitude: -0.1276, region: '歐洲' },
  { name: '巴黎', aliases: ['Paris'], longitude: 2.3522, region: '歐洲' },
  { name: '柏林', aliases: ['Berlin'], longitude: 13.405, region: '歐洲' },
  { name: '羅馬', aliases: ['Rome'], longitude: 12.4964, region: '歐洲' },
  { name: '馬德里', aliases: ['Madrid'], longitude: -3.7038, region: '歐洲' },
  { name: '阿姆斯特丹', aliases: ['Amsterdam'], longitude: 4.9041, region: '歐洲' },
  { name: '莫斯科', aliases: ['Moscow'], longitude: 37.6173, region: '歐洲' },
  { name: '紐約', aliases: ['纽约', 'New York'], longitude: -74.006, region: '美洲' },
  { name: '洛杉磯', aliases: ['洛杉矶', 'Los Angeles'], longitude: -118.2437, region: '美洲' },
  { name: '舊金山', aliases: ['旧金山', 'San Francisco'], longitude: -122.4194, region: '美洲' },
  { name: '芝加哥', aliases: ['Chicago'], longitude: -87.6298, region: '美洲' },
  { name: '溫哥華', aliases: ['温哥华', 'Vancouver'], longitude: -123.1207, region: '美洲' },
  { name: '多倫多', aliases: ['多伦多', 'Toronto'], longitude: -79.3832, region: '美洲' },
  { name: '墨西哥城', aliases: ['Mexico City'], longitude: -99.1332, region: '美洲' },
  { name: '聖保羅', aliases: ['圣保罗', 'Sao Paulo'], longitude: -46.6333, region: '美洲' },
  { name: '雪梨', aliases: ['悉尼', 'Sydney'], longitude: 151.2093, region: '大洋洲' },
  { name: '墨爾本', aliases: ['墨尔本', 'Melbourne'], longitude: 144.9631, region: '大洋洲' },
  { name: '奧克蘭', aliases: ['奥克兰', 'Auckland'], longitude: 174.7633, region: '大洋洲' },
  { name: '開羅', aliases: ['开罗', 'Cairo'], longitude: 31.2357, region: '非洲' },
  { name: '約翰尼斯堡', aliases: ['约翰尼斯堡', 'Johannesburg'], longitude: 28.0473, region: '非洲' },
  { name: '奈洛比', aliases: ['内罗毕', 'Nairobi'], longitude: 36.8219, region: '非洲' },
]

export function findCity(query: string): CityOption | undefined {
  const normalized = query.trim()
  if (!normalized) return undefined
  return CITIES.find(
    (city) => city.name === normalized || city.aliases.some((alias) => alias === normalized),
  )
}

export function citiesByRegion(): Record<CityOption['region'], CityOption[]> {
  const groups: Record<CityOption['region'], CityOption[]> = {
    台灣: [],
    亞洲: [],
    歐洲: [],
    美洲: [],
    大洋洲: [],
    非洲: [],
  }
  for (const city of CITIES) groups[city.region].push(city)
  return groups
}
