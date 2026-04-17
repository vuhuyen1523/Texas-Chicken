import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';
import './Map.css';
import Banner from '../images/banner-map.jpg';
import Header from '../components/Header';
import Sidetool from '../components/Sidetool';
import Footer from '../components/Footer';
import countrydata from '../tinh_tp.json';
import state from '../quan_huyen.json';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';

const center = {
  lat: 21.0285,
  lng: 105.8542,
};

function Map() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const location = useLocation();
  const { selectedCountry, selectedState } = location.state || {};
  const [stateData, setStateData] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [selectedCountryCode, setSelectedCountryCode] = useState(selectedCountry || '');
  const [selectedStateCode, setSelectedStateCode] = useState(selectedState || '');
  const [filteredRestaurants, setFilteredRestaurants] = useState([]);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: 'AIzaSyBgJQ8M1Ts2benNNi8mAAqf2UBqWa_Uaks',
    libraries: ['places'],
  });

  const restaurant = [
    { name: "TEXAS CHICKEN SORA GARDENS BÌNH DƯƠNG", add: "Tầng 02, Lô 205, TTTM Sora Gardens SC - Lô C19, Đại lộ Hùng Vương, P. Hòa Phú, Tp. Thủ Dầu Một, Bình Dương, Thành phố Thủ Dầu Một, Bình Dương", num: "02743803066", email: "texaschicken.sorabd@fb.mesa.vn", lat: 16.4519, lng: 107.5610, countrycode: "74", statecode: "718" },
    { name: "TEXAS CHICKEN PARC MALL", add: "Tầng 3, TTTM Parc Mall - 547-549 Tạ Quang Bửu, Phường 4, Quận 8, Hồ Chí Minh", num: "(028) 6685 2839", email: "texaschicken.pmq8@fb.mesa.vn", lat: 10.7547, lng: 106.6636, countrycode: "79", statecode: "776" },
    { name: "TEXAS CHICKEN MẬU THÂN", add: "15D Mậu Thân, Quận Ninh Kiều, Cần Thơ", num: "(0292) 2217979", email: "texaschicken.mttc@fb.mesa.vn", lat: 10.0381, lng: 105.7854, countrycode: "92", statecode: "916" },
    { name: "TEXAS CHICKEN TRẦN PHÚ", add: "97A Trần Phú, Phường Văn Quán, Quận Hà Đông, Tp.Hà Nội, Quận Hà Đông, Hà Nội", num: "(024) 6681 2488", email: "texaschicken.tphn@fb.mesa.vn", lat: 20.9833, lng: 105.7921, countrycode: "01", statecode: "268" },
    { name: "TEXAS CHICKEN VÕ VĂN NGÂN", add: "13 Võ Văn Ngân, Phường Linh Chiểu, Tp.Thủ Đức, Tp.Hồ Chí Minh, Quận Thủ Đức, Hồ Chí Minh", num: "028 66 57 52 79", email: "texaschicken.vvn@fb.mesa.vn", lat: 10.8504, lng: 106.7690, countrycode: "79", statecode: "762" },
    { name: "TEXAS CHICKEN LINH ĐÀM", add: "Ô đất số 02-Dãy A-Lô TT3, Khu đô thị mới Tây Nam hồ Linh Đàm, Quận Hoàng Mai, Hà Nội", num: "(024) 6675 5505", email: "texaschicken.ld@fb.mesa.vn", lat: 20.9609, lng: 105.8441, countrycode: "01", statecode: "008" }
  ];

  useEffect(() => {
    if (selectedCountryCode) {
      const filteredStates = state.filter(getstate => getstate.countrycode === selectedCountryCode);
      setStateData(filteredStates);
    }
  }, [selectedCountryCode]);

  const handleCountryChange = (event) => {
    const country = event.target.value;
    setSelectedCountryCode(country);

    const filteredStates = state.filter(getstate => getstate.countrycode === country);
    setStateData(filteredStates);
    setSelectedStateCode('');
  };

  const handleStateChange = (event) => {
    setSelectedStateCode(event.target.value);
  };

  const handleSearch = () => {
    const filtered = restaurant.filter(item =>
      (selectedCountryCode === '' || item.countrycode === selectedCountryCode) &&
      (selectedStateCode === '' || item.statecode === selectedStateCode)
    );

    setFilteredRestaurants(filtered);

    if (filtered.length > 0) {
      setSelectedMarker({ lat: filtered[0].lat, lng: filtered[0].lng });
    } else {
      setSelectedMarker(null);
    }
  };

  const handleListItemClick = (lat, lng) => {
    setSelectedMarker({ lat, lng });
  };

  const customMarkerIcon = {
    path: "M12 2C8.13 2 5 5.13 5 9c0 4.25 5.35 9.92 6.05 10.62a.75.75 0 0 0 1.05 0C13.65 18.92 19 13.25 19 9c0-3.87-3.13-7-7-7zm0 11.5c-2.48 0-4.5-2.02-4.5-4.5S9.52 4.5 12 4.5s4.5 2.02 4.5 4.5-2.02 4.5-4.5 4.5z",
    fillColor: "#9a3324",
    fillOpacity: 1,
    strokeWeight: 1,
    scale: 2,
  };

  return (
    <div>
      <div className='head'>
        <Header />
      </div>
      <div className='inner-banner'>
        <a href='/'><img src={Banner} alt='' /></a>
        <p>NHÀ HÀNG</p>
      </div>
      <div className='map-bg'>
        <h3>HỆ THỐNG NHÀ HÀNG TEXAS CHICKEN</h3>
        <div className='bg-control-select'>
          <select className='control' value={selectedCountryCode} onChange={handleCountryChange}>
            <option value="">Tỉnh / Thành phố</option>
            {countrydata.map((getcountry, index) => (
              <option value={getcountry.code} key={index}>{getcountry.name}</option>
            ))}
          </select>

          <select className='control' value={selectedStateCode} onChange={handleStateChange}>
            <option value="">Quận / Huyện</option>
            {stateData.map((getstate, index) => (
              <option value={getstate.code} key={index}>{getstate.name}</option>
            ))}
          </select>

          <button className='control-btn' onClick={handleSearch}>
            <FontAwesomeIcon icon={faSearch} />
            <p>TÌM KIẾM</p>
          </button>
        </div>
      </div>
      <div className='map-control'>
        <div className='map-address'>
          <p className='map-address-txt'>Kết quả tìm được</p>
          <ul>
            {(filteredRestaurants.length > 0 ? filteredRestaurants : restaurant).map((item, index) => (
              <li key={index} onClick={() => handleListItemClick(item.lat, item.lng)}>
                <h4>{item.name}</h4>
                <p>{item.add}</p>
                <p>{item.num}</p>
                <p>{item.email}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className='map-show'>
          {isLoaded ? (
            <GoogleMap
              mapContainerStyle={{ width: '100%', height: '100%' }}
              center={selectedMarker || center}
              zoom={12}
            >
              {selectedMarker && <Marker position={selectedMarker} icon={customMarkerIcon} />}
            </GoogleMap>
          ) : (
            <div>Loading...</div>
          )}
        </div>
      </div>
      <Sidetool />
      <Footer />
    </div>
  );
}

export default Map;