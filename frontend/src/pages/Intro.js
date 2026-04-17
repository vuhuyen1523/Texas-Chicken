import React, { useState, useEffect } from 'react'
import './Intro.css'
import Header from '../components/Header'
import Sidetool from '../components/Sidetool'
import Banner from '../images/banner_intro.jpg'
import Video from '../images/img-vid.jpg'
import GT1 from '../images/cc1.jpg'
import GT2 from '../images/cc2.jpg'
import GT3 from '../images/cc3.jpg'
import GT4 from '../images/cc4.jpg'
import D1 from '../images/d1.png'
import D2 from '../images/d2.png'
import D3 from '../images/d3.png'
import E1 from '../images/e1.png'
import E2 from '../images/e2.png'
import E3 from '../images/e3.png'
import E4 from '../images/e4.png'
import E5 from '../images/e5.png'
import F1 from '../images/f1.png'
import F2 from '../images/f2.png'
import F3 from '../images/f3.png'
import F4 from '../images/f4.png'
import G1 from '../images/g1.png'
import G2 from '../images/g2.png'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCirclePlay } from '@fortawesome/free-solid-svg-icons'
import Footer from '../components/Footer'

function Intro() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [showModal, setShowModal] = useState(false);

  const handleOpenModal = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  return (
    <div>
      <div className='head'>
        <Header/>
      </div>
      <div className='inner-banner'>
        <a href='/'><img src={Banner} alt='' /></a>
        <p>GIỚI THIỆU</p>
      </div>
      <div className='intro1'>
        <div className='txt1'>
          <h1>TEXAS CHICKEN</h1>
          <p>Được thành lập tại thành phố San Antonio, bang Texas (Mỹ) năm 1952, Texas Chicken là một trong những thương hiệu hàng đầu thế giới về ngành dịch vụ ăn nhanh. Texas Chicken hiện là thương hiệu quốc tế hàng đầu về gà rán, phục vụ trên 3 triệu quý khách mỗi tuần trên toàn hệ thống 1,700 tiệm của Texas Chicken tại nước Mỹ và 26 nước trên toàn thế giới.</p>
          <p>Thương hiệu gà rán Texas cam kết chỉ sử dụng những nguyên liệu gà tươi ngon, chất lượng nhất, không sử dụng thực phẩm đông lạnh. Các món ăn sẽ được chế biến hàng ngày và đảm bảo nóng hổi, giòn ngon khi đem ra bàn phục vụ thực khách.</p>
          <p>Đến thị trường Việt Nam vào cuối năm 2012,  đến nay Texas Chicken đã nhanh chóng phát triển với 30 nhà hàng  tại Tp.HCM, Bình Dương, Nha Trang, Hà Nội, Hải Phòng và Biên Hòa, thu hút đông đảo thực khách đến trải nghiệm các sản phẩm “Gà rán đậm vị Texas”.</p>
        </div>
        <img onClick={handleOpenModal} src={Video} style={{cursor: 'pointer'}} alt='' />
        <div className="video-btn"></div>
        <button onClick={handleOpenModal} className='pl-icon-bg'>
          <FontAwesomeIcon icon={faCirclePlay} />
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
      </div>
      <div>
        <div className='intro-1950'>
          <h1>TẤT CẢ BẮT ĐẦU NHƯ THẾ NÀO</h1>
          <div className='arrow-down'></div>
          <p className='year'>1950'S</p>
          <div className='gt'>
            <div className='gt1'>
              <img src={GT1} alt='' />
              <p>Ông ấy tên là George W. Church, Sr. và ông ấy là lý do khiến bạn thèm ăn thịt gà đến vậy. Cảm ơn ông, George, từ tận đáy của vị giác của chúng tôi.</p>
            </div>
            <div className='gt2'>
              <img src={GT2} alt='' />
              <p>George W. Church, Sr. mở Church’s Fried Chicken-To-Go ở trung tâm thành phố San Antonio đối diện với Alamo.</p>
            </div>
            <div className='gt3'>
              <img src={GT3} alt='' />
              <p>Churchie ™ trở thành linh vật đáng yêu của thương hiệu.</p>
            </div>
            <div className='gt4'>
              <img style={{height: '95px'}} src={GT4} alt='' />
              <p>Ớt Jalapeño là món phụ đầu tiên được thêm vào thực đơn.</p>
            </div>
          </div>
        </div>
        <div className='intro-1960'>
          <h1>1960'S</h1>
          <div className='gt'>
            <div className='gt11'>
              <img src={D1} alt='' />
              <p>Church’s ® có hơn 100 nhà hàng ở bảy tiểu bang.</p>
            </div>
            <div className='gt12'>
              <img src={D2} alt='' />
              <p>George W. (Bill) Church, Jr tiếp quản công ty sau khi cha anh qua đời.</p>
            </div>
            <div className='gt13'>
              <img src={D3} alt='' />
              <p>Church’s ® trở thành một công ty đại chúng. Khu phức hợp Trụ sở Quốc gia của Church’s ® mở tại San Antonio, Texas.</p>
            </div>
          </div>
        </div>
        <div className='intro-1970'>
          <h1>1970'S</h1>
          <div className='gt'>
            <div className='gt21'>
              <img src={E1} alt='' />
              <p>Church’s ® tham gia Sở giao dịch chứng khoán NY. Tạp chí Phố Wall gọi Church’s ® là “công ty tăng trưởng được quản lý tốt nhất trên toàn quốc.”</p>
            </div>
            <div className='gt22'>
              <img src={E2} alt='' />
              <p>Franchise của Church’s ® đầu tiên mở ra bên ngoài Hoa Kỳ tại Vancouver, Canada.</p>
            </div>
            <div className='gt23'>
              <img src={E3} alt='' />
              <p>Nhà hàng của chúng tôi có một diện mạo mới.</p>
            </div>
            <div className='gt24'>
              <img src={E4} alt='' />
              <p>Church’s ® thứ 1000 ® mở cửa tại Phoenix, Arizona.</p>
            </div>
            <div className='gt25'>
              <img src={E5} alt='' />
              <p>Chiến dịch quảng cáo mới khác biệt giữa Church’s ® với đối thủ cạnh tranh.</p>
            </div>
          </div>
        </div>
        <div className='intro-1980'>
          <h1>1980'S</h1>
          <div className='gt'>
            <div className='gt31'>
              <img src={F1} alt='' />
              <p>Chiến dịch quảng cáo mới được tạo ra để đối mặt với sự cạnh tranh. Lời kêu gọi hành động "Kick the Bucket" đối đầu trực tiếp với một chuỗi gà khác.</p>
            </div>
            <div className='gt32'>
              <img src={F2} alt='' />
              <p>Church’s ® được nâng cấp một lần nữa. Màu sắc được cập nhật thành xanh lá cây, trắng và cam.</p>
            </div>
            <div className='gt33'>
              <img src={F3} alt='' />
              <p>Big Chicken Sandwich hoàn toàn mới của Church’s ® lập kỷ lục công ty! Gần 1.400 được bán trong một ngày.</p>
            </div>
            <div className='gt34'>
              <img src={F4} alt='' />
              <p>Texas Chicken® đầu tiên mở tại Indonesia.</p>
            </div>
          </div>
        </div>
        <div className='intro-1981'>
          <h1>1980'S</h1>
          <div className='gt'>
            <div className='gt41'>
              <img src={G1} alt='' />
              <p>Chúng tôi sống và tin tưởng vào di sản đích thực của mình, Con đường Texas.</p>
            </div>
            <div className='gt42'>
              <img src={G2} alt='' />
              <p>AFC, công ty mẹ mới của Church’s Chicken®, chuyển trụ sở chính của Church’s® đến Atlanta, Georgia.</p>
            </div>
            <div className='gt43'>
              <p>Sau 12 năm gắn bó với AFC, Church’s® được mua lại bởi một công ty cổ phần tư nhân và không còn liên kết với bất kỳ thương hiệu nào khác.</p>
            </div>
          </div>
        </div>
      </div>
      <Sidetool />
      <Footer />
    </div>
  )
}

export default Intro
