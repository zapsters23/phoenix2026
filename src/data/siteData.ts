import { SITE_CONFIG } from './siteConfig';

export interface StudyHub {
  id: string;
  regionLabel: string;
  hubRoute: string;
  stateLabel: string;
  cities: {
    name: string;
    colleges: string;
    highlight: string;
    to: string;
  }[];
  image: string;
}

export const STUDY_HUBS: StudyHub[] = [
  {
    id: 'chennai',
    regionLabel: 'Chennai',
    hubRoute: '/colleges/chennai',
    stateLabel: 'Tamil Nadu',
    image: '/images/campus-chennai.jpg',
    cities: [
      { name: 'Guindy, Adyar & Central Chennai', colleges: 'Loyola, MMC, Stella Maris, Ethiraj', highlight: 'Heritage & autonomous campuses', to: '/colleges/chennai' },
      { name: 'OMR & ECR Corridor', colleges: 'Shiv Nadar Univ, Sathyabama, Jeppiaar, Hindustan, Sai Univ', highlight: 'Deemed, private & autonomous campuses', to: '/colleges/chennai' },
      { name: 'Porur, Avadi, Poonamallee & Tiruvallur', colleges: 'SRIHER, Saveetha, Panimalar, RMK, Vel Tech', highlight: 'Greater Chennai & Tiruvallur corridor', to: '/colleges/chennai' },
    ],
  },
  {
    id: 'coimbatore',
    regionLabel: 'Coimbatore',
    hubRoute: '/colleges/coimbatore',
    stateLabel: 'Tamil Nadu',
    image: '/images/campus-coimbatore.jpg',
    cities: [
      { name: 'Peelamedu', colleges: 'PSG Tech, CIT, PSGRKCW', highlight: 'Engineering, technology and women’s colleges', to: '/colleges/coimbatore' },
      { name: 'Ettimadai & Saravanampatti Campuses', colleges: 'Amrita, KCT, Karunya, SKCET', highlight: 'Residential & tech campuses', to: '/colleges/coimbatore' },
      { name: 'State University & Agri Zone', colleges: 'Bharathiar Univ, TNAU, GCT', highlight: 'Research, Science & Agriculture', to: '/colleges/coimbatore' },
    ],
  },
  {
    id: 'trichy',
    regionLabel: 'Trichy',
    hubRoute: '/colleges/trichy',
    stateLabel: 'Tamil Nadu',
    image: '/images/campus-heritage.jpg',
    cities: [
      { name: 'Tiruchirappalli Academic Hub', colleges: 'IIM Trichy', highlight: 'Management', to: '/colleges/trichy' },
      { name: 'Autonomous & State Universities', colleges: 'Bishop Heber, Bharathidasan Univ', highlight: 'Arts, Science & Research', to: '/colleges/trichy' },
      { name: 'Samayapuram Private University', colleges: 'Dhanalakshmi Srinivasan University', highlight: 'Multi-disciplinary private university', to: '/colleges/trichy' },
    ],
  },
  {
    id: 'madurai',
    regionLabel: 'Madurai',
    hubRoute: '/colleges/madurai',
    stateLabel: 'Tamil Nadu',
    image: '/images/campus-heritage.jpg',
    cities: [
      { name: 'Madurai Education District', colleges: 'TCE, Madurai Kamaraj University', highlight: 'Aided Engineering & Research', to: '/colleges/madurai' },
      { name: 'Virudhunagar District', colleges: 'Mepco, Kalasalingam', highlight: 'Engineering in Sivakasi & Krishnankoil', to: '/colleges?q=Virudhunagar#results' },
      { name: 'Tirunelveli', colleges: 'Manonmaniam Sundaranar University', highlight: 'State public university', to: '/colleges?city=Tirunelveli#results' },
    ],
  },
  {
    id: 'bangalore',
    regionLabel: 'Bangalore',
    hubRoute: '/colleges/bangalore',
    stateLabel: 'Karnataka',
    image: '/images/campus-chennai.jpg',
    cities: [
      { name: 'Central & South Bengaluru Universities', colleges: "Christ Univ, St. Joseph's Univ, JAIN, PES Univ", highlight: 'Engineering, Arts, Commerce & Law', to: '/colleges/bangalore' },
      { name: 'Bengaluru Engineering & Management', colleges: 'BMSCE, Alliance, Acharya, Sambhram, T. John', highlight: 'Engineering and management', to: '/colleges/bangalore' },
      { name: 'Medical, Pharmacy, Nursing & Allied Health', colleges: 'RRMCH, Krupanidhi, Gayathri, Harsha & Tumakuru', highlight: 'Includes campuses in Tumakuru', to: '/colleges/bangalore' },
    ],
  },
];

export const OFFICES = [
  {
    city: 'Chennai Desk',
    address: 'Guidance across Chennai & Greater Chennai / Tiruvallur corridor',
    phone: SITE_CONFIG.contact.phoneFormatted,
    email: SITE_CONFIG.contact.email,
  },
  {
    city: 'Coimbatore Desk',
    address: 'Admissions guidance for Coimbatore campuses',
    phone: SITE_CONFIG.contact.phoneFormatted,
    email: SITE_CONFIG.contact.email,
  },
  {
    city: 'Tiruchirappalli (Trichy) Desk',
    address: 'Admissions guidance for Trichy & Central Tamil Nadu',
    phone: SITE_CONFIG.contact.phoneFormatted,
    email: SITE_CONFIG.contact.email,
  },
  {
    city: 'Madurai Desk',
    address: 'Admissions guidance for Madurai & South Tamil Nadu',
    phone: SITE_CONFIG.contact.phoneFormatted,
    email: SITE_CONFIG.contact.email,
  },
  {
    city: 'Bangalore (Bengaluru) Desk',
    address: 'Dedicated admissions guidance for Bengaluru & Karnataka institutions',
    phone: SITE_CONFIG.contact.phoneFormatted,
    email: SITE_CONFIG.contact.email,
  },
];
