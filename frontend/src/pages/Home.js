import React, {useState, useEffect} from 'react'
import { useNavigate } from 'react-router-dom';
import countrydata from '../tinh_tp.json'
import state from '../quan_huyen.json'
import Slider from 'react-slick'
import 'slick-carousel/slick/slick.css'; 
import 'slick-carousel/slick/slick-theme.css';
import './Home.css'
import BannerHead from '../images/banner_head.jpg'
import Img1 from '../images/bg-sel.jpg'
import Img2 from '../images/bg-news.jpg'
import Image2 from '../images/bg-map.jpg'
import ImgVid from '../images/vid-head.jpg'
import KT from '../images/bgend.png'
import KT1 from '../images/end1.png'
import KT2 from '../images/end2.png'
import KT3 from '../images/end3.png'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlay } from '@fortawesome/free-solid-svg-icons'
import Sidetool from '../components/Sidetool';
import combos from '../data/combos';
import data from '../data/data';

function Home() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: false
  };

  const setting = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 2,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 2000,
    arrows: false
  };

  const [showModal, setShowModal] = useState(false);

  const handleOpenModal = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const [selectedCountry, setSelectedCountry] = useState('');
  const [stateData, setStateData] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const navigate = useNavigate();

  const handleCountryChange = (event) => {
    const countryCode = event.target.value;
    setSelectedCountry(countryCode);

    if (countryCode) {
      const filteredStates = state.filter(getstate => getstate.countrycode === countryCode);
      setStateData(filteredStates);
    } else {
      setStateData([]);
    }
  };

  const handleStateChange = (event) => {
    setSelectedState(event.target.value);
  };

  const handleSearch = () => {
    navigate('/nhahang', { state: { selectedCountry, selectedState } });
  };

  return (
    <div>
      <div className='head'>
        <Header />
      </div>
      <div className='banner-head'>
        <a href='/'><img src={BannerHead} alt='' /></a>
      </div>
      <img className='bg-sel' src={Img1} alt='' />
      <div className='best-seller'>
        <a className='txt-best-seller' href='/thucdon'>HÔM NAY ĂN GÌ?</a>
        <Slider {...settings}>
          {combos.map(combo => (
            <div key={combo.id} className='product-item'>
              <a className='product-img' href={`/${combo.link}`}><img src={combo.imgSrc} alt='' /></a>
              <a className='name-pr' href={`/${combo.link}`}>{combo.name}</a>
              <div className='price-pr'>
                <p>Giá: </p>
                <p className='new-price'>{combo.newPrice}</p>
              </div>
              <a className='btn-review' href={`/${combo.link}`}>Xem chi tiết</a>
            </div>
          ))}
        </Slider>
      </div>
      <div className='map-head'>
        <img src={Image2} alt=''/>
        <div className='map-in-head'>
          <p>TÌM NHÀ HÀNG GẦN BẠN</p>
          <div className='select-wrapper'>
            <select className='form-control' value={selectedCountry} onChange={handleCountryChange}>
              <option value="">Tỉnh / Thành phố</option>
              {
                countrydata.map((getcountry, index) => (
                  <option value={getcountry.code} key={index}>{getcountry.name}</option>
                ))
              }
            </select>
          </div>
          <div className='select-wrap'>
            <select className='form-control' value={selectedState} onChange={handleStateChange}>
              <option value="">Quận / Huyện</option>
              {
                stateData.map((getstate, index) => (
                  <option value={getstate.code} key={index}>{getstate.name}</option>
                ))
              }
            </select>
          </div>
          <button type='submit' onClick={handleSearch}>Tìm kiếm</button>
        </div>
      </div>
      <div className='intro-head'>
        <img src={ImgVid} onClick={handleOpenModal} alt='' />
        <div className="vid-btn">
        </div>
        <button onClick={handleOpenModal} className='play-icon-bg'>
            <FontAwesomeIcon icon={faPlay} />
        </button>
        {showModal && (
          <div className="modal-vid">
            <div className="modal-content-vid">
              <span className="close" onClick={handleCloseModal}>&times;</span>
              <iframe
                width="800"
                height="455"
                src="https://www.youtube.com/embed/h1AkwbJ-7H0?autoplay=1"
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        )}
        <div className='parallelogram'></div>
        <div className='txt-intro'>
          <h2>ĐÔI NÉT VỀ</h2>
          <h1>TEXAS CHICKEN</h1>
          <p>Đến thị trường Việt Nam vào cuối năm 2012, đến nay Texas Chicken đã nhanh chóng phát triển với 30 nhà hàng tại Tp.HCM, Bình Dương, Nha Trang, Hà Nội, Hải Phòng và Biên Hòa, thu hút đông đảo thực khách đến trải nghiệm các sản phẩm “Gà rán đậm vị Texas”.</p>
          <a href='/gioithieu'>TÌM HIỂU THÊM</a>
        </div>
      </div>
      <img className='bg-sel' src={Img2} alt='' />
      <div className='news-head'>
        <a className='txt-news-head' href='/tintuc'>TIN TỨC & SỰ KIỆN</a>
        <Slider {...setting}>
          {data.map(data => (
            <div key={data.id} className='news-item-home'>
              <a className='img-news' href={`/${data.link}`}><img src={data.image_url} alt='' /></a>
              <a className='name-news' href={`/${data.link}`}>{data.title}</a>
              <p className='txt-news'>{data.description}</p>
            </div>
          ))}
        </Slider>
      </div>
      <div className='final-head-bg'>
        <div className='final-head'>
          <img src={KT} alt='' />
          <a className='img-in' href='/'><img src={KT1} alt='' /></a>
          <a className='txt-in' href='/'><h2>GÀ GIÒN CHUẨN<br/>TƯƠI 100%</h2></a>
          <p>Thưởng thức gà rán giòn tan,<br/>sử dụng gà tươi 100% từ nông trại</p>
        </div>
        <div className='final-head'>
          <img src={KT} alt='' />
          <a className='img-in' href='/'><img src={KT2} alt='' /></a>
          <a className='txt-in' href='/'><h2>NƯỚC NGỌT UỐNG<br/>KHÔNG GIỚI HẠN</h2></a>
          <p>Uống nước ngọt thoải mái với<br />concept refill miễn phí</p>
        </div>
        <div className='final-head'>
          <img src={KT} alt='' />
          <a className='img-in' href='/'><img src={KT3} alt='' /></a>
          <a className='txt-in' href='/'><h2>DỊCH VỤ CHUYÊN NGHIỆP &<br/>KHÔNG GIAN HIỆN ĐẠI</h2></a>
          <p>Trải nghiệm phong cách phục vụ chuyên nghiệp &<br/>không gian cực kool</p>
        </div>
      </div>
      <div className='sidetool'>
        <Sidetool />
      </div>
      <Footer />
    </div>
  )
}

export default Home