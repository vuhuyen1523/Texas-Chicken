import React, { useState } from 'react'
import axios from 'axios'
import './Contact.css'
import Banner from '../images/banner-con.jpg'
import Header from '../components/Header'
import Sidetool from '../components/Sidetool'
import Footer from '../components/Footer'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEnvelope, faGlobe, faLocationDot, faPaperPlane, faPhoneFlip } from '@fortawesome/free-solid-svg-icons'

function Contact() {
    const [mail, setMail] = useState('');
    const [fullname, setFullname] = useState('');
    const [phone, setPhone] = useState('');
    const [message, setMessage] = useState('');
    const [errors, setErrors] = useState({});

    function sendFeedback(event) {
        event.preventDefault();

        if(mail && fullname && phone && message) {
            axios.post("http://localhost:4000/send_mail", {
                mail,
                fullname,
                phone,
                message
            })
            .then(() => alert('Gửi email thành công'))
            .catch(() => alert('Gửi email thất bại'));
        }
        else {
            alert('Hãy điền đầy đủ thông tin');
        }
    }

    const handleBlur = (field) => {
        const nameRegex = /^[a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂưăạảấầẩẫậắằẳẵặẹẻẽềềểếỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵỷỹ\s]+$/;
        const newErrors = { ...errors };

        switch (field) {
            case 'fullname':
                if (!fullname || fullname.length < 2) {
                    newErrors.fullname = 'Tên phải có ít nhất 2 ký tự';
                } else if (!nameRegex.test(fullname)) {
                    newErrors.fullname = 'Tên chỉ chứa chữ cái';
                } else {
                    delete newErrors.fullname;
                }
                break;
            case 'phone':
                const phoneRegex = /^0[1-9][0-9]{8}$/;
                if (!phone) {
                    newErrors.phone = 'Hãy nhập số điện thoại';
                } else if (!phoneRegex.test(phone)) {
                    newErrors.phone = 'Số điện thoại có 10 chữ số và bắt đầu bằng 0';
                } else {
                    delete newErrors.phone;
                }
                break;
            case 'mail':
                const mailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
                if (!mail) {
                    newErrors.mail = 'Hãy nhập email';
                } else if (!mailRegex.test(mail)) {
                    newErrors.mail = 'Email phải đúng định dạng (vd: example@gmail.com)';
                } else {
                    delete newErrors.mail;
                }
                break;
            case 'message':
                if (!message || message.length < 5) {
                    newErrors.message = 'Nội dung phải nhiều hơn 5 ký tự';
                } else {
                    delete newErrors.message;
                }
                break;
            default:
                break;
        }

        setErrors(newErrors);
    };

    return (
        <div>
        <div className='head'>
            <Header/>
        </div>
        <div className='inner-banner'>
            <a href='/'><img src={Banner} alt='' /></a>
            <p>LIÊN HỆ - GÓP Ý</p>
        </div>
        <div className='contact-head'>
            <div className='contact-infor'>
                <h2 style={{color: '#9a3324', fontSize: '40px', fontWeight: '800', marginBottom: '10px'}}>TEXAS CHICKEN VIETNAM</h2>
                <div className='contact-infor-item'>
                    <div className='contact-txt-item'>
                        <p style={{color: '#f8b02d'}}><FontAwesomeIcon icon={faLocationDot} /></p>
                        <p style={{color: '#9a3324'}}>Địa chỉ:</p>
                    </div>
                    <p style={{marginLeft: '23px'}}>202 Lý Chính Thắng, Phường 09, Quận 3, TP. Hồ Chí Minh</p>
                </div>
                <div className='contact-infor-item'>
                    <div className='contact-txt-item'>
                        <p style={{color: '#f8b02d'}}><FontAwesomeIcon icon={faPhoneFlip} /></p>
                        <p style={{color: '#9a3324'}}>Điện thoại:</p>
                    </div>
                    <p style={{marginLeft: '23px'}}>(028) 393 11 039</p>
                </div>
                <div className='contact-infor-item'>
                    <div className='contact-txt-item'>
                        <p style={{color: '#f8b02d'}}><FontAwesomeIcon icon={faEnvelope} /></p>
                        <p style={{color: '#9a3324'}}>Email:</p>
                    </div>
                    <p style={{marginLeft: '23px'}}>info.texaschicken@fb.mesa.vn</p>
                </div>
                <div className='contact-infor-item'>
                    <div className='contact-txt-item'>
                        <p style={{color: '#f8b02d'}}><FontAwesomeIcon icon={faGlobe} /></p>
                        <p style={{color: '#9a3324'}}>Website:</p>
                    </div>
                    <p style={{marginLeft: '23px'}}>www.texaschickenvn.com</p>
                </div>
                <a href='/nhahang' className='btn-contact'>
                    <p className='btn-contact-map'><FontAwesomeIcon icon={faLocationDot} /></p>
                    <p className='txt-contact-map'>Bản đồ</p>
                </a>
            </div>
            <div className='contact-email'>
                <h2>GỬI THÔNG TIN CHO CHÚNG TÔI</h2>
                <form onSubmit={sendFeedback}>
                    <div className={`div_input ${errors.fullname ? 'has-error' : ''}`}>
                        <input onBlur={() => handleBlur('fullname')} onChange={(e) => setFullname(e.target.value)} value={fullname} name='fullname' type='text' placeholder='Họ tên *' />
                        {errors.fullname && (
                            <span className="error-message">
                                {errors.fullname}
                            </span>
                        )}
                    </div>
                    <div className={`div_input ${errors.phone ? 'has-error' : ''}`}>
                        <input onBlur={() => handleBlur('phone')} onChange={(e) => setPhone(e.target.value)} value={phone} name='phone' type='text' placeholder='Điện thoại *' />
                        {errors.phone && (
                            <span className="error-message">
                                {errors.phone}
                            </span>
                        )}
                    </div>
                    <div className={`div_input ${errors.mail ? 'has-error' : ''}`}>
                        <input onBlur={() => handleBlur('mail')} onChange={(e) => setMail(e.target.value)} value={mail} name='email' type='text' placeholder='Email *' required />
                        {errors.mail && (
                            <span className="error-message">
                                {errors.mail}
                            </span>
                        )}
                    </div>
                    <div className={`div_input ${errors.message ? 'has-error' : ''}`}>
                        <textarea onBlur={() => handleBlur('message')} onChange={(e) => setMessage(e.target.value)} value={message} name='message' type='text' placeholder='Nội dung *' required />
                        {errors.message && (
                            <span className="error-message">
                                {errors.message}
                            </span>
                        )}
                    </div>
                    <div className='contact-email-bottom'>
                        <button type='submit' className='btn-contact-email'>
                            <FontAwesomeIcon icon={faPaperPlane} />
                            <p>Gửi</p>
                        </button>
                    </div>
                </form>
            </div>
        </div>
        <div className='sidetool'>
                <Sidetool />
            </div>
            <Footer />
        </div>
    )
}

export default Contact
