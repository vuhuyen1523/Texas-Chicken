import React from 'react'
import './Sidetool.css'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowUp, faCommentDots, faPhone } from '@fortawesome/free-solid-svg-icons'
import { faFacebookMessenger } from '@fortawesome/free-brands-svg-icons'

function Sidetool() {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };
  
  return (
    <div className='bg-tool'>
        <ul className='bg-tool-side'>
            <li>
              <a href='tel:+1234567890'><FontAwesomeIcon icon={faPhone} className='phone-icon' /></a>
              <span className='phone-label'>Điện thoại: (096) 310 1049</span>
            </li>
            <li>
              <a href='https://m.me/TexaschickenVN' target='_blank' rel='noopener noreferrer'><FontAwesomeIcon icon={faFacebookMessenger} /></a>
              <span className='mess-label'>Chat FB cùng chúng tôi</span>
            </li>
            <li>
              <a href='https://zalo.me/884340211286408960' target='_blank' rel='noopener noreferrer'><FontAwesomeIcon icon={faCommentDots} /></a>
              <span className='zl-label'>Chat Zalo cùng chúng tôi</span>
            </li>
            <li onClick={scrollToTop}>
              <FontAwesomeIcon icon={faArrowUp} className='arrow-icon' />
              <span className='up-label'>Đi lên trên</span>
            </li>
        </ul>
    </div>
  )
}

export default Sidetool
