import type { Source, SourceId } from './types';

/** Every B&W time in the app comes from one of these manufacturer documents (read Nov 2026). */
export const SOURCES: Record<SourceId, Source> = {
  'kodak-f4017': {
    id: 'kodak-f4017',
    title: 'KODAK PROFESSIONAL TRI-X 320 and 400 Films · F-4017',
    publisher: 'Kodak Alaris',
    date: '2016',
    url: 'https://imaging.kodakalaris.com/sites/default/files/files/products/f4017_TriX.pdf',
    method: 'kodak',
  },
  'kodak-f4016': {
    id: 'kodak-f4016',
    title: 'KODAK PROFESSIONAL T-MAX 100 Film · F-4016',
    publisher: 'Kodak Alaris',
    date: '2016',
    url: 'https://imaging.kodakalaris.com/sites/default/files/files/products/f4016_TMax_100.pdf',
    method: 'kodak',
  },
  'kodak-f4043': {
    id: 'kodak-f4043',
    title: 'KODAK PROFESSIONAL T-MAX 400 Film · F-4043',
    publisher: 'Kodak Alaris',
    date: '2016',
    url: 'https://imaging.kodakalaris.com/sites/default/files/files/products/f4043_TMax_400.pdf',
    method: 'kodak',
  },
  'ilford-chart-2015': {
    id: 'ilford-chart-2015',
    title: 'ILFORD Film processing chart',
    publisher: 'Ilford (HARMAN)',
    date: 'Apr 2015',
    url: 'https://www.ilfordphoto.com/wp/wp-content/uploads/2017/03/Film-processing-chart-.pdf',
    method: 'ilford',
  },
  'ilford-powder-2024': {
    id: 'ilford-powder-2024',
    title: 'PERCEPTOL, ID-11 and MICROPHEN technical information',
    publisher: 'Ilford (HARMAN)',
    date: 'Aug 2024',
    url: 'https://www.ilfordphoto.com/wp/wp-content/uploads/2024/09/ILFORD-POWDER-CHEM-190824.pdf',
    method: 'ilford',
  },
  'ilford-hc-2025': {
    id: 'ilford-hc-2025',
    title: 'ILFOTEC HC technical information',
    publisher: 'Ilford (HARMAN)',
    date: 'Feb 2025',
    url: 'https://www.ilfordphoto.com/wp/wp-content/uploads/2025/02/ILFOTEC-HC-200225.pdf',
    method: 'ilford',
  },
  'ilford-ddx-2019': {
    id: 'ilford-ddx-2019',
    title: 'ILFOTEC DD-X technical information',
    publisher: 'Ilford (HARMAN)',
    date: 'Aug 2019',
    url: 'https://www.ilfordphoto.com/wp/wp-content/uploads/2019/08/ILFOTEC-DDX-AUG19.pdf',
    method: 'ilford',
  },
  'kentmere-100-2022': {
    id: 'kentmere-100-2022',
    title: 'KENTMERE PAN 100 technical information',
    publisher: 'Ilford (HARMAN)',
    date: 'Jul 2022',
    url: 'https://www.ilfordphoto.com/wp/wp-content/uploads/2022/12/KENTMERE-PAN-100_04_07_22.pdf',
    method: 'ilford',
  },
  'kentmere-200-2025': {
    id: 'kentmere-200-2025',
    title: 'KENTMERE PAN 200 technical information',
    publisher: 'Ilford (HARMAN)',
    date: 'Mar 2025',
    url: 'https://www.ilfordphoto.com/',
    method: 'ilford',
  },
  'ilford-ilfosol3-2024': {
    id: 'ilford-ilfosol3-2024',
    title: 'ILFOSOL 3 technical information',
    publisher: 'Ilford (HARMAN)',
    date: 'Sept 2024',
    url: 'https://www.ilfordphoto.com/amfile/file/download/file/572/product/542/',
    method: 'ilford',
  },
  'kentmere-400-2022': {
    id: 'kentmere-400-2022',
    title: 'KENTMERE PAN 400 technical information',
    publisher: 'Ilford (HARMAN)',
    date: 'Jul 2022',
    url: 'https://www.ilfordphoto.com/wp/wp-content/uploads/2022/12/KENTMERE-PAN-400_04_07_22.pdf',
    method: 'ilford',
  },
};

/** Ilford's own wording when it publishes times for other makers' films or developers. */
export const OTHER_MAKER_CAVEAT =
  "Ilford publishes this time for another maker's film or developer as a starting guide; the other maker may change their product.";
