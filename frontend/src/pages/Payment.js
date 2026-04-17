// import React, { useState, useEffect } from 'react';
// import "./Payment.css";
// import Header from "../components/Header";
// import Footer from "../components/Footer";
// import cities from '../tinh_tp.json';
// import districts from '../quan_huyen.json';
// import wards from '../xa_phuong.json';
// import axios from 'axios';

// function Payment() {
//   const [errors, setErrors] = useState({});
//   const [fullname, setFullname] = useState('');
//   const [phone, setPhone] = useState('');
//   const [house, setHouse] = useState('');
//   const [payment, setPayment] = useState('');
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const [selectedCity, setSelectedCity] = useState('');
//   const [districtData, setDistrictData] = useState([]);
//   const [selectedDistrict, setSelectedDistrict] = useState('');
//   const [wardData, setWardData] = useState([]);
//   const [selectedWard, setSelectedWard] = useState('');

//   const [cartItems, setCartItems] = useState([]);
//   const [subtotal, setSubtotal] = useState(0);
//   const [discountAmount, setDiscountAmount] = useState(0);
//   const [totalAmount, setTotalAmount] = useState(0);
//   const [appliedCoupon, setAppliedCoupon] = useState(null);

//   useEffect(() => {
//     const storedUserId = localStorage.getItem('userID');
    
//     if (!storedUserId) {
//       alert('Vui lòng đăng nhập để tiếp tục');
//       window.location.href = '/login';
//       return;
//     }
    
//     if (storedUserId) {
//       // Fetch user data
//       axios.get(`http://localhost:4000/api/clients/${storedUserId}`)
//         .then((response) => {
//           const data = response.data;
          
//           setFullname(data.name || '');
//           setPhone(data.phone || '');
          
//           // Parse địa chỉ theo đúng format: "Số nhà, Phường, Quận, Tỉnh"
//           if (data.address) {
//             const addressParts = data.address.split(', ').map(part => part.trim());
            
//             if (addressParts.length >= 4) {
//               const houseNumber = addressParts[0];
//               const wardName = addressParts[1];
//               const districtName = addressParts[2];
//               const cityName = addressParts[3];
              
//               setHouse(houseNumber);
              
//               const foundCity = cities.find(c => c.name === cityName);
//               if (foundCity) {
//                 setSelectedCity(foundCity.code);
                
//                 const filteredDistricts = districts.filter(
//                   d => d.countrycode === foundCity.code
//                 );
//                 setDistrictData(filteredDistricts);
                
//                 const foundDistrict = filteredDistricts.find(d => d.name === districtName);
//                 if (foundDistrict) {
//                   setSelectedDistrict(foundDistrict.code);
                  
//                   const filteredWards = wards.filter(
//                     w => w.parent_code === foundDistrict.code
//                   );
//                   setWardData(filteredWards);
                  
//                   const foundWard = filteredWards.find(w => w.name === wardName);
//                   if (foundWard) {
//                     setSelectedWard(foundWard.code);
//                   }
//                 }
//               }
//             }
//           }
//         })
//         .catch((error) => {
//           console.error('Error fetching user data:', error);
//         });

//       // Fetch cart data
//       axios.get(`http://localhost:4000/api/cart/user/${storedUserId}`)
//         .then((response) => {
//           const items = response.data.cart_items || [];
//           setCartItems(items);
          
//           // Tính subtotal
//           const calculatedSubtotal = items.reduce((sum, item) => {
//             return sum + (parseFloat(item.total_price) || 0);
//           }, 0);
//           setSubtotal(calculatedSubtotal);
          
//           // Lấy thông tin coupon đã áp dụng từ localStorage
//           const pendingCoupon = localStorage.getItem('pendingCoupon');
//           if (pendingCoupon) {
//             try {
//               const couponData = JSON.parse(pendingCoupon);
//               setAppliedCoupon(couponData);
//               setDiscountAmount(couponData.discount_amount || 0);
//               setTotalAmount(calculatedSubtotal - (couponData.discount_amount || 0));
//             } catch (error) {
//               console.error('Error parsing coupon:', error);
//               setTotalAmount(calculatedSubtotal);
//             }
//           } else {
//             setTotalAmount(calculatedSubtotal);
//           }
//         })
//         .catch((error) => {
//           console.error('Error fetching cart data:', error);
//         });
//     }
//   }, []);

//   const handleCityChange = (event) => {
//     const cityCode = event.target.value;
//     setSelectedCity(cityCode);
  
//     if (cityCode) {
//       const filteredDistricts = districts.filter(
//         (getdistrict) => getdistrict.countrycode === cityCode
//       );
//       setDistrictData(filteredDistricts);
//     } else {
//       setDistrictData([]);
//       setWardData([]);
//     }
//     setSelectedDistrict('');
//     setSelectedWard('');
//   };

//   const handleDistrictChange = (event) => {
//     const districtCode = event.target.value;
//     setSelectedDistrict(districtCode);
  
//     if (districtCode) {
//       const filteredWards = wards.filter(
//         (getward) => getward.parent_code === districtCode
//       );
//       setWardData(filteredWards);
//     } else {
//       setWardData([]);
//     }
//     setSelectedWard('');
//   };   
  
//   const handleWardChange = (event) => {
//     setSelectedWard(event.target.value);
//   };

//   const validate = () => {
//     const newErrors = {};
    
//     if (!fullname.trim()) newErrors.fullname = "Vui lòng nhập họ tên";
//     if (!phone.trim()) {
//       newErrors.phone = "Vui lòng nhập số điện thoại";
//     } else if (!/^[0-9]{10}$/.test(phone.trim())) {
//       newErrors.phone = "Số điện thoại không hợp lệ (10 số)";
//     }
    
//     if (!selectedCity) newErrors.city = "Vui lòng chọn tỉnh/thành phố";
//     if (!selectedDistrict) newErrors.district = "Vui lòng chọn quận/huyện";
//     if (!selectedWard) newErrors.ward = "Vui lòng chọn xã/phường";
//     if (!house.trim()) newErrors.house = "Vui lòng nhập số nhà";
    
//     if (!payment) newErrors.payment = "Vui lòng chọn phương thức thanh toán";
    
//     if (cartItems.length === 0) {
//       alert('Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi đặt hàng.');
//       return false;
//     }
    
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const recordCouponUsage = async (orderId) => {
//     const pendingCoupon = localStorage.getItem('pendingCoupon');
//     const userId = localStorage.getItem('userID');
    
//     if (pendingCoupon && userId) {
//       try {
//         const couponData = JSON.parse(pendingCoupon);
        
//         // Ghi nhận việc sử dụng coupon
//         await axios.post('http://localhost:4000/api/coupons/use', {
//           coupon_id: couponData.coupon_id,
//           user_id: userId,
//           order_id: orderId,
//           discount_amount: couponData.discount_amount
//         });
        
//         console.log('✅ Đã ghi nhận sử dụng mã giảm giá');
        
//         // Xóa coupon pending sau khi ghi nhận thành công
//         localStorage.removeItem('pendingCoupon');
//       } catch (error) {
//         console.error('❌ Lỗi khi ghi nhận coupon:', error);
//         // Không làm ảnh hưởng đến đơn hàng đã tạo thành công
//       }
//     }
//   };

//   const handleSubmit = async () => {
//     if (!validate()) return;
//     setIsSubmitting(true);

//     const user_id = localStorage.getItem('userID');
    
//     const wardName = wardData.find(w => w.code === selectedWard)?.name || '';
//     const districtName = districtData.find(d => d.code === selectedDistrict)?.name || '';
//     const cityName = cities.find(c => c.code === selectedCity)?.name || '';
    
//     const fullAddressText = `${house}, ${wardName}, ${districtName}, ${cityName}`;

//     const orderData = {
//       user_id,
//       fullname,
//       phone,
//       fullAddress: fullAddressText,
//       payment,
//       cartItems: cartItems.map(item => ({
//         product_id: item.product_id,
//         product_name: item.product_name,
//         selected_options: item.selected_options,
//         price: item.product_price,
//         cart_quantity: item.quantity,
//         total_price: item.total_price
//       })),
//       subtotal: subtotal,
//       discountAmount: discountAmount,
//       totalAmount: totalAmount,
//       couponCode: appliedCoupon ? appliedCoupon.coupon_code : null
//     };

//     console.log('Sending order data:', orderData);

//     try {
//       const res = await axios.post(
//         'http://localhost:4000/api/donhang',
//         orderData,
//         {
//           headers: {
//             'Content-Type': 'application/json'
//           }
//         }
//       );

//       console.log('Response:', res.data);

//       if (res.data.success) {
//         const orderId = res.data.order_id;
        
//         // Lưu order ID để sử dụng sau này
//         localStorage.setItem('lastOrderId', orderId);

//         // Ghi nhận việc sử dụng coupon SAU KHI đơn hàng được tạo thành công
//         await recordCouponUsage(orderId);

//         if (payment === 'COD') {
//           alert('✅ Đặt hàng thành công! Cảm ơn bạn đã mua hàng.');
//           localStorage.removeItem('cart');
//           window.location.href = '/';
//           return;
//         }

//         if (payment === 'ATM') {
//           const paymentRes = await axios.post(
//             'http://localhost:4000/api/vnpay/create-payment',
//             {
//               amount: totalAmount,
//               orderInfo: `Thanh toán đơn hàng #${orderId}`,
//               orderId
//             }
//           );
    
//           // Chuyển hướng đến trang thanh toán VNPay
//           window.location.href = paymentRes.data.paymentUrl;
//           return;
//         }
//       } else {
//         alert('Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại.');
//         setIsSubmitting(false);
//       }

//     } catch (error) {
//       console.error('Full error:', error);
//       console.error('Error response:', error.response?.data);
      
//       const errorMsg = error.response?.data?.error || 
//                       error.response?.data?.message || 
//                       error.message ||
//                       'Đặt hàng thất bại!';
      
//       alert(`Lỗi: ${errorMsg}`);
//       setIsSubmitting(false);
//     }
//   };

//   const parseOptions = (optionsString) => {
//     try {
//       if (!optionsString) return [];
//       if (Array.isArray(optionsString)) return optionsString;
//       return JSON.parse(optionsString);
//     } catch (error) {
//       console.error("Error parsing options:", error);
//       return [];
//     }
//   };

//   return (
//     <div>
//       <Header />

//       <div className="pay-page">
//         <div className="pay-container">
//           <h1 className="pay-title">THANH TOÁN</h1>

//           <div className="pay-layout">
//             <div className="pay-form-section">
//               <div className="pay-section">
//                 <h3 className="pay-section-title">Thông tin người nhận</h3>
//                 <div className="pay-row-2">
//                   <div className="pay-input-group">
//                     <label className="pay-label">
//                       Họ và tên <span className="pay-required">*</span>
//                     </label>
//                     <input
//                       className={`pay-input ${errors.fullname ? 'pay-input-error' : ''}`}
//                       value={fullname}
//                       onChange={(e) => setFullname(e.target.value)}
//                       placeholder="Nhập họ và tên"
//                     />
//                     {errors.fullname && <span className="pay-error-text">{errors.fullname}</span>}
//                   </div>
//                   <div className="pay-input-group">
//                     <label className="pay-label">
//                       Số điện thoại <span className="pay-required">*</span>
//                     </label>
//                     <input
//                       type="tel"
//                       className={`pay-input ${errors.phone ? 'pay-input-error' : ''}`}
//                       value={phone}
//                       onChange={(e) => setPhone(e.target.value)}
//                       placeholder="Nhập số điện thoại"
//                     />
//                     {errors.phone && <span className="pay-error-text">{errors.phone}</span>}
//                   </div>
//                 </div>
//               </div>

//               <div className="pay-section">
//                 <h3 className="pay-section-title">Thông tin vận chuyển</h3>
//                 <div className="pay-row-2">
//                   <div className="pay-input-group">
//                     <label className="pay-label">
//                       Tỉnh/Thành phố <span className="pay-required">*</span>
//                     </label>
//                     <select
//                       className={`pay-select ${errors.city ? 'pay-input-error' : ''}`}
//                       value={selectedCity}
//                       onChange={handleCityChange}
//                     >
//                       <option value="">Chọn tỉnh/thành phố</option>
//                       {cities.map((getcity, index) => (
//                         <option value={getcity.code} key={index}>
//                           {getcity.name}
//                         </option>
//                       ))}
//                     </select>
//                     {errors.city && <span className="pay-error-text">{errors.city}</span>}
//                   </div>
//                   <div className="pay-input-group">
//                     <label className="pay-label">
//                       Quận/Huyện <span className="pay-required">*</span>
//                     </label>
//                     <select
//                       className={`pay-select ${errors.district ? 'pay-input-error' : ''}`}
//                       value={selectedDistrict}
//                       onChange={handleDistrictChange}
//                       disabled={!selectedCity}
//                     >
//                       <option value="">Chọn quận/huyện</option>
//                       {districtData.map((getdistrict, index) => (
//                         <option value={getdistrict.code} key={index}>
//                           {getdistrict.name}
//                         </option>
//                       ))}
//                     </select>
//                     {errors.district && <span className="pay-error-text">{errors.district}</span>}
//                   </div>
//                 </div>

//                 <div className="pay-row-2">
//                   <div className="pay-input-group">
//                     <label className="pay-label">
//                       Xã/Phường <span className="pay-required">*</span>
//                     </label>
//                     <select
//                       className={`pay-select ${errors.ward ? 'pay-input-error' : ''}`}
//                       value={selectedWard}
//                       onChange={handleWardChange}
//                       disabled={!selectedDistrict}
//                     >
//                       <option value="">Chọn xã/phường</option>
//                       {wardData.map((getward, index) => (
//                         <option value={getward.code} key={index}>
//                           {getward.name}
//                         </option>
//                       ))}
//                     </select>
//                     {errors.ward && <span className="pay-error-text">{errors.ward}</span>}
//                   </div>
//                   <div className="pay-input-group">
//                     <label className="pay-label">
//                       Số nhà <span className="pay-required">*</span>
//                     </label>
//                     <input
//                       className={`pay-input ${errors.house ? 'pay-input-error' : ''}`}
//                       value={house}
//                       onChange={(e) => setHouse(e.target.value)}
//                       placeholder="Số nhà, tên đường"
//                     />
//                     {errors.house && <span className="pay-error-text">{errors.house}</span>}
//                   </div>
//                 </div>
//               </div>

//               <div className="pay-section">
//                 <h3 className="pay-section-title">Phương thức thanh toán</h3>
//                 {errors.payment && <span className="pay-error-text">{errors.payment}</span>}
                
//                 <label className={`pay-method ${payment === 'COD' ? 'pay-method-active' : ''}`}>
//                   <input
//                     type="radio"
//                     value="COD"
//                     checked={payment === 'COD'}
//                     onChange={() => setPayment('COD')}
//                     className="pay-radio"
//                   />
//                   <div>
//                     <div className="pay-method-title">💵 Thanh toán khi nhận hàng (COD)</div>
//                   </div>
//                 </label>

//                 <label className={`pay-method ${payment === 'ATM' ? 'pay-method-active' : ''}`}>
//                   <input
//                     type="radio"
//                     value="ATM"
//                     checked={payment === 'ATM'}
//                     onChange={() => setPayment('ATM')}
//                     className="pay-radio"
//                   />
//                   <div>
//                     <div className="pay-method-title">💳 Thẻ ATM</div>
//                   </div>
//                 </label>
//               </div>

//               <button 
//                 className="pay-button" 
//                 onClick={handleSubmit}
//                 disabled={isSubmitting}
//               >
//                 {isSubmitting ? 'Đang xử lý...' : 'Đặt hàng ngay'}
//               </button>
//             </div>

//             <div className="pay-summary-section">
//               <div className="pay-summary-card">
//                 <h2 className="pay-summary-title">Thông tin đơn hàng</h2>

//                 {cartItems.length > 0 ? (
//                   <>
//                     <div className="pay-products-list">
//                       {cartItems.map((item) => {
//                         const selectedOptions = parseOptions(item.selected_options);
//                         return (
//                           <div key={item.cart_item_id} className="pay-product-row">
//                             <img 
//                               src={item.product_image 
//                                 ? `http://localhost:4000/uploads/product/${item.product_image}` 
//                                 : "https://via.placeholder.com/60"
//                               } 
//                               alt={item.product_name}
//                               className="pay-product-img"
//                             />
//                             <div className="pay-product-info">
//                               <p className="pay-product-name">{item.product_name}</p>
                              
//                               {selectedOptions.length > 0 && (
//                                 <div className="pay-product-options">
//                                   {selectedOptions.map((option, index) => (
//                                     <span key={index} className="pay-option-tag">
//                                       {option.option_name}
//                                     </span>
//                                   ))}
//                                 </div>
//                               )}
                              
//                               <p className="pay-product-qty">x{item.quantity}</p>
//                             </div>
//                             <p className="pay-product-price">
//                               {new Intl.NumberFormat("vi-VN", {
//                                 style: "currency",
//                                 currency: "VND",
//                               }).format(item.total_price)}
//                             </p>
//                           </div>
//                         );
//                       })}
//                     </div>

//                     <div className="pay-divider"></div>

//                     <div className="pay-summary-row">
//                       <span>Tạm tính:</span>
//                       <span className="pay-summary-value">
//                         {new Intl.NumberFormat("vi-VN", {
//                           style: "currency",
//                           currency: "VND",
//                         }).format(subtotal)}
//                       </span>
//                     </div>
                    
//                     {appliedCoupon && discountAmount > 0 && (
//                       <>
//                         <div className="pay-summary-row pay-discount-row">
//                           <span>
//                             Giảm giá ({appliedCoupon.coupon_code}):
//                           </span>
//                           <span className="pay-discount-amount">
//                             -{new Intl.NumberFormat("vi-VN", {
//                               style: "currency",
//                               currency: "VND",
//                             }).format(discountAmount)}
//                           </span>
//                         </div>
//                         <div className="pay-coupon-applied">
//                           🎉 Đã áp dụng mã <strong>{appliedCoupon.coupon_code}</strong>
//                         </div>
//                       </>
//                     )}
                    
//                     <div className="pay-summary-row">
//                       <span>Vận chuyển:</span>
//                       <span className="pay-free-shipping">Miễn phí</span>
//                     </div>
                    
//                     <div className="pay-divider"></div>
                    
//                     <div className="pay-total-row">
//                       <span>Tổng cộng:</span>
//                       <span className="pay-total-amount">
//                         {new Intl.NumberFormat("vi-VN", {
//                           style: "currency",
//                           currency: "VND",
//                         }).format(totalAmount)}
//                       </span>
//                     </div>
                    
//                     {appliedCoupon && discountAmount > 0 && (
//                       <div className="pay-savings-info">
//                         💰 Bạn tiết kiệm được {new Intl.NumberFormat("vi-VN", {
//                           style: "currency",
//                           currency: "VND",
//                         }).format(discountAmount)}!
//                       </div>
//                     )}
//                   </>
//                 ) : (
//                   <p className="pay-empty-cart">Giỏ hàng trống</p>
//                 )}
                
//                 <a href="/giohang" className="pay-back-link">
//                   ← Trở lại giỏ hàng
//                 </a>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       <Footer />
//     </div>
//   );
// }

// export default Payment;

import React, { useState, useEffect } from 'react';
import "./Payment.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import cities from '../tinh_tp.json';
import districts from '../quan_huyen.json';
import wards from '../xa_phuong.json';
import axios from 'axios';

function Payment() {
  const [errors, setErrors] = useState({});
  const [fullname, setFullname] = useState('');
  const [phone, setPhone] = useState('');
  const [house, setHouse] = useState('');
  const [payment, setPayment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedCity, setSelectedCity] = useState('');
  const [districtData, setDistrictData] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [wardData, setWardData] = useState([]);
  const [selectedWard, setSelectedWard] = useState('');

  const [cartItems, setCartItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    const storedUserId = localStorage.getItem('userID');
    
    if (!storedUserId) {
      alert('Vui lòng đăng nhập để tiếp tục');
      window.location.href = '/login';
      return;
    }
    
    if (storedUserId) {
      // Fetch user data
      axios.get(`http://localhost:4000/api/clients/${storedUserId}`)
        .then((response) => {
          const data = response.data;
          
          setFullname(data.name || '');
          setPhone(data.phone || '');
          
          // Parse địa chỉ theo đúng format: "Số nhà, Phường, Quận, Tỉnh"
          if (data.address) {
            const addressParts = data.address.split(', ').map(part => part.trim());
            
            if (addressParts.length >= 4) {
              const houseNumber = addressParts[0];
              const wardName = addressParts[1];
              const districtName = addressParts[2];
              const cityName = addressParts[3];
              
              setHouse(houseNumber);
              
              const foundCity = cities.find(c => c.name === cityName);
              if (foundCity) {
                setSelectedCity(foundCity.code);
                
                const filteredDistricts = districts.filter(
                  d => d.countrycode === foundCity.code
                );
                setDistrictData(filteredDistricts);
                
                const foundDistrict = filteredDistricts.find(d => d.name === districtName);
                if (foundDistrict) {
                  setSelectedDistrict(foundDistrict.code);
                  
                  const filteredWards = wards.filter(
                    w => w.parent_code === foundDistrict.code
                  );
                  setWardData(filteredWards);
                  
                  const foundWard = filteredWards.find(w => w.name === wardName);
                  if (foundWard) {
                    setSelectedWard(foundWard.code);
                  }
                }
              }
            }
          }
        })
        .catch((error) => {
          console.error('Error fetching user data:', error);
        });

      // Fetch cart data
      axios.get(`http://localhost:4000/api/cart/user/${storedUserId}`)
        .then((response) => {
          const items = response.data.cart_items || [];
          setCartItems(items);
          
          // Tính subtotal
          const calculatedSubtotal = items.reduce((sum, item) => {
            return sum + (parseFloat(item.total_price) || 0);
          }, 0);
          setSubtotal(calculatedSubtotal);
          
          // Lấy thông tin coupon đã áp dụng từ localStorage
          const pendingCoupon = localStorage.getItem('pendingCoupon');
          if (pendingCoupon) {
            try {
              const couponData = JSON.parse(pendingCoupon);
              setAppliedCoupon(couponData);
              setDiscountAmount(couponData.discount_amount || 0);
              setTotalAmount(calculatedSubtotal - (couponData.discount_amount || 0));
            } catch (error) {
              console.error('Error parsing coupon:', error);
              setTotalAmount(calculatedSubtotal);
            }
          } else {
            setTotalAmount(calculatedSubtotal);
          }
        })
        .catch((error) => {
          console.error('Error fetching cart data:', error);
        });
    }
  }, []);

  const handleCityChange = (event) => {
    const cityCode = event.target.value;
    setSelectedCity(cityCode);
  
    if (cityCode) {
      const filteredDistricts = districts.filter(
        (getdistrict) => getdistrict.countrycode === cityCode
      );
      setDistrictData(filteredDistricts);
    } else {
      setDistrictData([]);
      setWardData([]);
    }
    setSelectedDistrict('');
    setSelectedWard('');
  };

  const handleDistrictChange = (event) => {
    const districtCode = event.target.value;
    setSelectedDistrict(districtCode);
  
    if (districtCode) {
      const filteredWards = wards.filter(
        (getward) => getward.parent_code === districtCode
      );
      setWardData(filteredWards);
    } else {
      setWardData([]);
    }
    setSelectedWard('');
  };   
  
  const handleWardChange = (event) => {
    setSelectedWard(event.target.value);
  };

  const validate = () => {
    const newErrors = {};
    
    if (!fullname.trim()) newErrors.fullname = "Vui lòng nhập họ tên";
    if (!phone.trim()) {
      newErrors.phone = "Vui lòng nhập số điện thoại";
    } else if (!/^[0-9]{10}$/.test(phone.trim())) {
      newErrors.phone = "Số điện thoại không hợp lệ (10 số)";
    }
    
    if (!selectedCity) newErrors.city = "Vui lòng chọn tỉnh/thành phố";
    if (!selectedDistrict) newErrors.district = "Vui lòng chọn quận/huyện";
    if (!selectedWard) newErrors.ward = "Vui lòng chọn xã/phường";
    if (!house.trim()) newErrors.house = "Vui lòng nhập số nhà";
    
    if (!payment) newErrors.payment = "Vui lòng chọn phương thức thanh toán";
    
    if (cartItems.length === 0) {
      alert('Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi đặt hàng.');
      return false;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const recordCouponUsage = async (orderId) => {
    const pendingCoupon = localStorage.getItem('pendingCoupon');
    const userId = localStorage.getItem('userID');
    
    if (pendingCoupon && userId) {
      try {
        const couponData = JSON.parse(pendingCoupon);
        
        // Ghi nhận việc sử dụng coupon
        await axios.post('http://localhost:4000/api/coupons/use', {
          coupon_id: couponData.coupon_id,
          user_id: userId,
          order_id: orderId,
          discount_amount: couponData.discount_amount
        });
        
        console.log('✅ Đã ghi nhận sử dụng mã giảm giá');
        
        // Xóa coupon pending sau khi ghi nhận thành công
        localStorage.removeItem('pendingCoupon');
      } catch (error) {
        console.error('❌ Lỗi khi ghi nhận coupon:', error);
        // Không làm ảnh hưởng đến đơn hàng đã tạo thành công
      }
    }
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsSubmitting(true);

    const user_id = localStorage.getItem('userID');
    
    const wardName = wardData.find(w => w.code === selectedWard)?.name || '';
    const districtName = districtData.find(d => d.code === selectedDistrict)?.name || '';
    const cityName = cities.find(c => c.code === selectedCity)?.name || '';
    
    const fullAddressText = `${house}, ${wardName}, ${districtName}, ${cityName}`;

    const orderData = {
      user_id,
      fullname,
      phone,
      fullAddress: fullAddressText,
      payment,
      cartItems: cartItems.map(item => ({
        product_id: item.product_id,
        product_name: item.product_name,
        selected_options: item.selected_options,
        price: item.product_price,
        cart_quantity: item.quantity,
        total_price: item.total_price
      })),
      subtotal: subtotal,
      discountAmount: discountAmount,
      totalAmount: totalAmount,
      couponCode: appliedCoupon ? appliedCoupon.coupon_code : null
    };

    console.log('Sending order data:', orderData);

    try {
      const res = await axios.post(
        'http://localhost:4000/api/donhang',
        orderData,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('Response:', res.data);

      if (res.data.success) {
        const orderId = res.data.order_id;
        
        // Lưu order ID để sử dụng sau này
        localStorage.setItem('lastOrderId', orderId);

        if (payment === 'COD') {
          // CHỈ ghi nhận coupon với COD vì đơn hàng đã chắc chắn thành công
          await recordCouponUsage(orderId);
          
          alert('✅ Đặt hàng thành công! Cảm ơn bạn đã mua hàng.');
          localStorage.removeItem('cart');
          window.location.href = '/';
          return;
        }

        if (payment === 'ATM') {
          // KHÔNG ghi nhận coupon ở đây
          // Sẽ ghi nhận trong PaymentResult.js SAU KHI thanh toán thành công
          const paymentRes = await axios.post(
            'http://localhost:4000/api/vnpay/create-payment',
            {
              amount: totalAmount,
              orderInfo: `Thanh toán đơn hàng #${orderId}`,
              orderId
            }
          );
    
          // Chuyển hướng đến trang thanh toán VNPay
          // pendingCoupon vẫn còn trong localStorage
          window.location.href = paymentRes.data.paymentUrl;
          return;
        }
      } else {
        alert('Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại.');
        setIsSubmitting(false);
      }

    } catch (error) {
      console.error('Full error:', error);
      console.error('Error response:', error.response?.data);
      
      const errorMsg = error.response?.data?.error || 
                      error.response?.data?.message || 
                      error.message ||
                      'Đặt hàng thất bại!';
      
      alert(`Lỗi: ${errorMsg}`);
      setIsSubmitting(false);
    }
  };

  const parseOptions = (optionsString) => {
    try {
      if (!optionsString) return [];
      if (Array.isArray(optionsString)) return optionsString;
      return JSON.parse(optionsString);
    } catch (error) {
      console.error("Error parsing options:", error);
      return [];
    }
  };

  return (
    <div>
      <Header />

      <div className="pay-page">
        <div className="pay-container">
          <h1 className="pay-title">THANH TOÁN</h1>

          <div className="pay-layout">
            <div className="pay-form-section">
              <div className="pay-section">
                <h3 className="pay-section-title">Thông tin người nhận</h3>
                <div className="pay-row-2">
                  <div className="pay-input-group">
                    <label className="pay-label">
                      Họ và tên <span className="pay-required">*</span>
                    </label>
                    <input
                      className={`pay-input ${errors.fullname ? 'pay-input-error' : ''}`}
                      value={fullname}
                      onChange={(e) => setFullname(e.target.value)}
                      placeholder="Nhập họ và tên"
                    />
                    {errors.fullname && <span className="pay-error-text">{errors.fullname}</span>}
                  </div>
                  <div className="pay-input-group">
                    <label className="pay-label">
                      Số điện thoại <span className="pay-required">*</span>
                    </label>
                    <input
                      type="tel"
                      className={`pay-input ${errors.phone ? 'pay-input-error' : ''}`}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Nhập số điện thoại"
                    />
                    {errors.phone && <span className="pay-error-text">{errors.phone}</span>}
                  </div>
                </div>
              </div>

              <div className="pay-section">
                <h3 className="pay-section-title">Thông tin vận chuyển</h3>
                <div className="pay-row-2">
                  <div className="pay-input-group">
                    <label className="pay-label">
                      Tỉnh/Thành phố <span className="pay-required">*</span>
                    </label>
                    <select
                      className={`pay-select ${errors.city ? 'pay-input-error' : ''}`}
                      value={selectedCity}
                      onChange={handleCityChange}
                    >
                      <option value="">Chọn tỉnh/thành phố</option>
                      {cities.map((getcity, index) => (
                        <option value={getcity.code} key={index}>
                          {getcity.name}
                        </option>
                      ))}
                    </select>
                    {errors.city && <span className="pay-error-text">{errors.city}</span>}
                  </div>
                  <div className="pay-input-group">
                    <label className="pay-label">
                      Quận/Huyện <span className="pay-required">*</span>
                    </label>
                    <select
                      className={`pay-select ${errors.district ? 'pay-input-error' : ''}`}
                      value={selectedDistrict}
                      onChange={handleDistrictChange}
                      disabled={!selectedCity}
                    >
                      <option value="">Chọn quận/huyện</option>
                      {districtData.map((getdistrict, index) => (
                        <option value={getdistrict.code} key={index}>
                          {getdistrict.name}
                        </option>
                      ))}
                    </select>
                    {errors.district && <span className="pay-error-text">{errors.district}</span>}
                  </div>
                </div>

                <div className="pay-row-2">
                  <div className="pay-input-group">
                    <label className="pay-label">
                      Xã/Phường <span className="pay-required">*</span>
                    </label>
                    <select
                      className={`pay-select ${errors.ward ? 'pay-input-error' : ''}`}
                      value={selectedWard}
                      onChange={handleWardChange}
                      disabled={!selectedDistrict}
                    >
                      <option value="">Chọn xã/phường</option>
                      {wardData.map((getward, index) => (
                        <option value={getward.code} key={index}>
                          {getward.name}
                        </option>
                      ))}
                    </select>
                    {errors.ward && <span className="pay-error-text">{errors.ward}</span>}
                  </div>
                  <div className="pay-input-group">
                    <label className="pay-label">
                      Số nhà <span className="pay-required">*</span>
                    </label>
                    <input
                      className={`pay-input ${errors.house ? 'pay-input-error' : ''}`}
                      value={house}
                      onChange={(e) => setHouse(e.target.value)}
                      placeholder="Số nhà, tên đường"
                    />
                    {errors.house && <span className="pay-error-text">{errors.house}</span>}
                  </div>
                </div>
              </div>

              <div className="pay-section">
                <h3 className="pay-section-title">Phương thức thanh toán</h3>
                {errors.payment && <span className="pay-error-text">{errors.payment}</span>}
                
                <label className={`pay-method ${payment === 'COD' ? 'pay-method-active' : ''}`}>
                  <input
                    type="radio"
                    value="COD"
                    checked={payment === 'COD'}
                    onChange={() => setPayment('COD')}
                    className="pay-radio"
                  />
                  <div>
                    <div className="pay-method-title">💵 Thanh toán khi nhận hàng (COD)</div>
                  </div>
                </label>

                <label className={`pay-method ${payment === 'ATM' ? 'pay-method-active' : ''}`}>
                  <input
                    type="radio"
                    value="ATM"
                    checked={payment === 'ATM'}
                    onChange={() => setPayment('ATM')}
                    className="pay-radio"
                  />
                  <div>
                    <div className="pay-method-title">💳 Thẻ ATM</div>
                  </div>
                </label>
              </div>

              <button 
                className="pay-button" 
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Đang xử lý...' : 'Đặt hàng ngay'}
              </button>
            </div>

            <div className="pay-summary-section">
              <div className="pay-summary-card">
                <h2 className="pay-summary-title">Thông tin đơn hàng</h2>

                {cartItems.length > 0 ? (
                  <>
                    <div className="pay-products-list">
                      {cartItems.map((item) => {
                        const selectedOptions = parseOptions(item.selected_options);
                        return (
                          <div key={item.cart_item_id} className="pay-product-row">
                            <img 
                              src={item.product_image 
                                ? `http://localhost:4000/uploads/product/${item.product_image}` 
                                : "https://via.placeholder.com/60"
                              } 
                              alt={item.product_name}
                              className="pay-product-img"
                            />
                            <div className="pay-product-info">
                              <p className="pay-product-name">{item.product_name}</p>
                              
                              {selectedOptions.length > 0 && (
                                <div className="pay-product-options">
                                  {selectedOptions.map((option, index) => (
                                    <span key={index} className="pay-option-tag">
                                      {option.option_name}
                                    </span>
                                  ))}
                                </div>
                              )}
                              
                              <p className="pay-product-qty">x{item.quantity}</p>
                            </div>
                            <p className="pay-product-price">
                              {new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              }).format(item.total_price)}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pay-divider"></div>

                    <div className="pay-summary-row">
                      <span>Tạm tính:</span>
                      <span className="pay-summary-value">
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(subtotal)}
                      </span>
                    </div>
                    
                    {appliedCoupon && discountAmount > 0 && (
                      <>
                        <div className="pay-summary-row pay-discount-row">
                          <span>
                            Giảm giá ({appliedCoupon.coupon_code}):
                          </span>
                          <span className="pay-discount-amount">
                            -{new Intl.NumberFormat("vi-VN", {
                              style: "currency",
                              currency: "VND",
                            }).format(discountAmount)}
                          </span>
                        </div>
                        <div className="pay-coupon-applied">
                          🎉 Đã áp dụng mã <strong>{appliedCoupon.coupon_code}</strong>
                        </div>
                      </>
                    )}
                    
                    <div className="pay-summary-row">
                      <span>Vận chuyển:</span>
                      <span className="pay-free-shipping">Miễn phí</span>
                    </div>
                    
                    <div className="pay-divider"></div>
                    
                    <div className="pay-total-row">
                      <span>Tổng cộng:</span>
                      <span className="pay-total-amount">
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(totalAmount)}
                      </span>
                    </div>
                    
                    {appliedCoupon && discountAmount > 0 && (
                      <div className="pay-savings-info">
                        💰 Bạn tiết kiệm được {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(discountAmount)}!
                      </div>
                    )}
                  </>
                ) : (
                  <p className="pay-empty-cart">Giỏ hàng trống</p>
                )}
                
                <a href="/giohang" className="pay-back-link">
                  ← Trở lại giỏ hàng
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Payment;