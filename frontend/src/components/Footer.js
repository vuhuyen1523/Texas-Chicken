import React from 'react'
import './Footer.css'
import congthuong from '../images/congthuong.png'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faGlobe, faLocationDot, faPhoneFlip } from '@fortawesome/free-solid-svg-icons';
import { faInstagram, faSquareFacebook, faYoutube } from '@fortawesome/free-brands-svg-icons';

function Footer() {
  return (
    <footer className="footer">
      <div className='split-footer'>
        <div className="footer-content">
          <h2 style={{color: '#f8b02d', marginBottom: '-5px'}}>TEXAS CHICKEN VIETNAM</h2>
          <div className='info-footer'>
            <p style={{color: '#f8b02d'}}><FontAwesomeIcon icon={faLocationDot} /></p>
            <p style={{color: 'white', fontSize: '14px'}}>202 Lý Chính Thắng, Phường 09, Quận 3, TP. Hồ Chí Minh</p>
          </div>
          <div className='info-footer'>
            <p style={{color: '#f8b02d'}}><FontAwesomeIcon icon={faPhoneFlip} /></p>
            <p style={{color: 'white', fontSize: '14px'}}>(028) 393 11 039</p>
          </div>
          <div className='info-footer'>
            <p style={{color: '#f8b02d'}}><FontAwesomeIcon icon={faEnvelope} /></p>
            <p style={{color: 'white', fontSize: '14px'}}>info.texaschicken@fb.mesa.vn</p>
          </div>
          <div className='info-footer'>
            <p style={{color: '#f8b02d'}}><FontAwesomeIcon icon={faGlobe} /></p>
            <p style={{color: 'white', fontSize: '14px'}}>www.texaschickenvn.com</p>
          </div>
          <a href='/nhahang' className='btn-map-footer'>
            <p className='btn-map'><FontAwesomeIcon icon={faLocationDot} /></p>
            <p className='txt-map'>Xem bản đồ</p>
          </a>
        </div>
        <div className='footer-content'>
          <h2 style={{color: '#f8b02d', marginBottom: '-5px'}}>Thông Tin</h2>
          <ul className='info-link'>
            <li><a href="/gioithieu">Giới thiệu</a></li>
            <li><a href="/thucdon">Thực đơn</a></li>
            <li><a href="/tintuc">Tin tức</a></li>
            <li><a href="/nhahang">Nhà hàng</a></li>
          </ul>
        </div>
        <div className='footer-content'>
        <h2 style={{color: '#f8b02d', marginBottom: '-5px'}}>Chính Sách</h2>
          <ul className='info-link'>
            <li><a href="/">Chính sách quy định</a></li>
            <li><a href="/">Chính sách bảo mật</a></li>
          </ul>
        </div>
        <div className='footer-content'>
          <h2 className='head-change'>Kết Nối Với Chúng Tôi</h2>
          <a className='contact-footer' href='/lienhe'>Liên hệ</a>
          <div className='social-footer'>
            <a href='https://www.facebook.com/TexaschickenVN'><FontAwesomeIcon style={{fontSize: '24px'}} icon={faSquareFacebook} /></a>
            <a href='https://www.youtube.com/channel/UCKB59nu0JGCO_krR-PepTuA'><FontAwesomeIcon style={{fontSize: '24px'}} icon={faYoutube} /></a>
            <a href='https://www.instagram.com/texaschickenvn/'><FontAwesomeIcon style={{fontSize: '24px'}} icon={faInstagram} /></a>
          </div>
          <div><a href='http://online.gov.vn/Home/WebDetails/136903' target='_blank' rel='noopener noreferrer'><img src={congthuong} alt='' /></a></div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>Copyright © 2022 Texas Chicken Vietnam</p>
        <p>Số GCNĐKDN: 4001215xxx - Ngày cấp: 0x/0x/20xx. Nơi cấp: Sở KH&ĐT Tỉnh ABC</p>
      </div>
    </footer>
  )
}

export default Footer;