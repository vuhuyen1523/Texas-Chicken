// import { useState, useEffect } from "react";
// import "./Cart.css";
// import Header from "../components/Header";
// import Footer from "../components/Footer";
// import axios from "axios";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import { faCircleXmark, faPlus, faMinus, faTrash } from "@fortawesome/free-solid-svg-icons";
// import { useNavigate } from "react-router-dom";
// import EmptyImg from "../images/emptyCart.png";

// function Cart() {
//   const navigate = useNavigate();
//   const [cartItems, setCartItems] = useState([]);
//   const [totalAmount, setTotalAmount] = useState(0);
//   const [showConfirmModal, setShowConfirmModal] = useState(false);
  
//   const MAX_TOTAL_AMOUNT = 100000000; // 100 triệu VNĐ

//   useEffect(() => {
//     const storedUserId = localStorage.getItem("userID");
//     console.log("UserID:", storedUserId);

//     axios
//       .get(`http://localhost:4000/api/cart/user/${storedUserId}`)
//       .then((response) => {
//         console.log("Cart data:", response.data);
//         setCartItems(response.data.cart_items);
//         setTotalAmount(response.data.total_amount);
//       })
//       .catch((error) => {
//         console.error("Error fetching cart data:", error);
//       });
//   }, []);

//   const handlePaymentClick = async () => {
//     const total = calculateTotal();
    
//     // Kiểm tra giới hạn trước khi thanh toán
//     if (total > MAX_TOTAL_AMOUNT) {
//       alert(`Tổng đơn hàng vượt quá giới hạn cho phép (${new Intl.NumberFormat("vi-VN", {
//         style: "currency",
//         currency: "VND",
//       }).format(MAX_TOTAL_AMOUNT)}). Vui lòng giảm số lượng sản phẩm!`);
//       return;
//     }
    
//     try {
//       const response = await fetch("http://localhost:4000/api/payment", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ total_amount: total }),
//       });
//       navigate("/thanhtoan");
//     } catch (error) {
//       alert("Đã có lỗi xảy ra trong quá trình thanh toán");
//     }
//   };

//   const handleRemoveItem = async (cart_item_id) => {
//     console.log("ID to delete:", cart_item_id);
//     try {
//       const response = await axios.delete(
//         `http://localhost:4000/api/cart/items/${cart_item_id}`
//       );
//       console.log("Product removed:", response.data);
      
//       const updatedItems = cartItems.filter((item) => item.cart_item_id !== cart_item_id);
//       setCartItems(updatedItems);
      
//       const newTotal = updatedItems.reduce((total, item) => {
//         return total + (item.total_price || item.product_price * item.quantity);
//       }, 0);      
//       setTotalAmount(newTotal);
//     } catch (error) {
//       console.error("Error removing item from cart:", error);
//       alert("Không thể xóa sản phẩm khỏi giỏ hàng");
//     }
//   };

//   const handleClearCart = async () => {
//     const storedUserId = localStorage.getItem("userID");
    
//     try {
//       const response = await axios.delete(
//         `http://localhost:4000/api/cart/${storedUserId}/clear`
//       );
      
//       console.log("Cart cleared:", response.data);
      
//       setCartItems([]);
//       setTotalAmount(0);
//       setShowConfirmModal(false);
      
//       alert("Đã xóa tất cả sản phẩm khỏi giỏ hàng");
//     } catch (error) {
//       console.error("Error clearing cart:", error);
//       alert("Không thể xóa giỏ hàng. Vui lòng thử lại!");
//       setShowConfirmModal(false);
//     }
//   };

//   const handleQuantityChange = async (cart_item_id, newQuantity) => {
//     if (newQuantity < 1) return;
  
//     // Tính toán tổng mới trước khi cập nhật
//     const updatedItems = cartItems.map(item => {
//       if (item.cart_item_id === cart_item_id) {
//         let optionsTotalPrice = 0;
//         const selectedOptions = parseOptions(item.selected_options);
//         selectedOptions.forEach(opt => {
//           optionsTotalPrice += Number(opt.option_price) || 0;
//         });

//         const itemPrice = Number(item.product_price) + optionsTotalPrice;

//         return {
//           ...item,
//           quantity: newQuantity,
//           total_price: itemPrice * newQuantity
//         };
//       }
//       return item;
//     });

//     const newTotal = updatedItems.reduce(
//       (sum, item) => sum + Number(item.total_price || 0),
//       0
//     );
    
//     // Kiểm tra giới hạn
//     if (newTotal > MAX_TOTAL_AMOUNT) {
//       alert(`Không thể cập nhật số lượng`);
//       return;
//     }
  
//     try {
//       await axios.put(
//         `http://localhost:4000/api/cart/items/${cart_item_id}`,
//         { quantity: newQuantity }
//       );
  
//       setCartItems(updatedItems);
//       setTotalAmount(newTotal);
  
//     } catch (error) {
//       console.error("Error updating quantity:", error);
//       alert("Không thể cập nhật số lượng");
//     }
//   };  

//   const calculateTotal = () => {
//     return cartItems.reduce((total, item) => {
//       const itemTotal = Number(item.total_price) || 0;
//       return total + itemTotal;
//     }, 0);
//   };

//   const parseOptions = (options) => {
//     if (!options || !Array.isArray(options)) return [];
//     return options;
//   };

//   if (cartItems.length === 0) {
//     return (
//       <div>
//         <div className="header">
//           <Header />
//         </div>
//         <div className="no-item-cart" data-cy="empty-cart">
//           <img src={EmptyImg} alt="" />
//           <p className="no-item-cart-text1">GIỎ HÀNG CỦA BẠN ĐANG TRỐNG</p>
//           <p className="no-item-cart-text2">Khám phá thực đơn của chúng tôi để thêm một số món ngon vào giỏ hàng của bạn.</p>
//           <a className="no-item-cart-btn" href="/thucdon">Khám phá thực đơn</a>
//         </div>
//         <div>
//           <Footer />
//         </div>
//       </div>
//     );
//   }

//   const currentTotal = calculateTotal();
//   const isOverLimit = currentTotal > MAX_TOTAL_AMOUNT;

//   return (
//     <div>
//       <div>
//         <Header />
//       </div>
      
//       <div className="cart-page" data-cy="cart-page">
//         <div className="cart-container">
//           <h1 className="cart-title">GIỎ HÀNG CỦA BẠN</h1>
          
//           {/* Cảnh báo vượt giới hạn */}
//           {isOverLimit && (
//             <div className="cart-warning" style={{
//               backgroundColor: '#fff3cd',
//               border: '1px solid #ffc107',
//               borderRadius: '8px',
//               padding: '15px',
//               marginBottom: '20px',
//               color: '#856404'
//             }}>
//               ⚠️ Tổng đơn hàng vượt quá giới hạn cho phép ({new Intl.NumberFormat("vi-VN", {
//                 style: "currency",
//                 currency: "VND",
//               }).format(MAX_TOTAL_AMOUNT)}). Vui lòng giảm số lượng sản phẩm để tiếp tục thanh toán.
//             </div>
//           )}
          
//           <div className="cart-layout">
//             <div className="cart-items-section" data-cy="cart-items">
//               <div className="cart-items-header">
//                 <span className="items-count">{cartItems.length} sản phẩm</span>
//                 <button 
//                   className="clear-cart-btn"
//                   data-cy="clear-cart-btn"
//                   onClick={() => setShowConfirmModal(true)}
//                 >
//                   <FontAwesomeIcon icon={faTrash} />
//                   <span>Xóa tất cả</span>
//                 </button>
//               </div>
              
//               {cartItems.map((item) => {
//                 const selectedOptions = parseOptions(item.selected_options);
//                 return (
//                   <div key={item.cart_item_id} className="cart-item-card" data-cy="cart-item">
//                     <div className="item-image">
//                       <img 
//                         src={item.product_image 
//                           ? `http://localhost:4000/uploads/product/${item.product_image}` 
//                           : "https://via.placeholder.com/120"
//                         } 
//                         alt={item.product_name} 
//                       />
//                     </div>
                    
//                     <div className="item-details">
//                       <h3 className="item-name">{item.product_name}</h3>
//                       <p className="item-price">
//                         {new Intl.NumberFormat("vi-VN", {
//                           style: "currency",
//                           currency: "VND",
//                         }).format(item.product_price)}
//                       </p>
                      
//                       {selectedOptions.length > 0 && (
//                         <div className="item-options">
//                           {selectedOptions.map((option, index) => (
//                             <div key={index} className="option-detail">
//                               <span className="option-group-name">{option.group_name}:</span>
//                               <span className="option-name">{option.option_name}</span>
//                               {parseFloat(option.option_price) > 0 && (
//                                 <span className="option-price-small">
//                                   (+{new Intl.NumberFormat("vi-VN", {
//                                     style: "currency",
//                                     currency: "VND",
//                                   }).format(parseFloat(option.option_price))})
//                                 </span>
//                               )}
//                             </div>
//                           ))}
//                         </div>
//                       )}
                      
//                       <div className="quantity-controls">
//                         <button 
//                           className="qty-btn"
//                           data-cy="decrease-qty"
//                           onClick={() => handleQuantityChange(item.cart_item_id, item.quantity - 1)}
//                         >
//                           <FontAwesomeIcon icon={faMinus} />
//                         </button>
//                         <span className="quantity-display" data-cy="item-quantity">{item.quantity}</span>
//                         <button 
//                           className="qty-btn"
//                           data-cy="increase-qty"
//                           onClick={() => handleQuantityChange(item.cart_item_id, item.quantity + 1)}
//                         >
//                           <FontAwesomeIcon icon={faPlus} />
//                         </button>
//                       </div>
//                     </div>
                    
//                     <div className="item-right">
//                       <button 
//                         className="remove-btn"
//                         data-cy="remove-item"
//                         onClick={() => handleRemoveItem(item.cart_item_id)}
//                       >
//                         <FontAwesomeIcon icon={faCircleXmark} />
//                       </button>
//                       <p className="item-total">
//                         {new Intl.NumberFormat("vi-VN", {
//                           style: "currency",
//                           currency: "VND",
//                         }).format(item.total_price || item.product_price * item.quantity)}
//                       </p>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
            
//             <div className="cart-summary-section" data-cy="cart-summary">
//               <div className="summary-card">
//                 <h2 className="summary-title">Tổng đơn hàng</h2>
                
//                 <div className="summary-row">
//                   <span>Tạm tính:</span>
//                   <span data-cy="cart-total" style={{ color: isOverLimit ? '#dc3545' : 'inherit' }}>
//                     {new Intl.NumberFormat("vi-VN", {
//                       style: "currency",
//                       currency: "VND",
//                     }).format(currentTotal)}
//                   </span>
//                 </div>
                
//                 <div className="summary-row">
//                   <span>Vận chuyển:</span>
//                   <span className="free-shipping">Miễn phí</span>
//                 </div>
                
//                 <div className="summary-divider"></div>
                
//                 <div className="summary-row total-row">
//                   <span>Tổng cộng:</span>
//                   <span className="total-amount" style={{ color: isOverLimit ? '#dc3545' : 'inherit' }}>
//                     {new Intl.NumberFormat("vi-VN", {
//                       style: "currency",
//                       currency: "VND",
//                     }).format(currentTotal)}
//                   </span>
//                 </div>
                
//                 {isOverLimit && (
//                   <p style={{ 
//                     fontSize: '12px', 
//                     color: '#dc3545', 
//                     marginTop: '10px',
//                     textAlign: 'center'
//                   }}>
//                     Giới hạn: {new Intl.NumberFormat("vi-VN", {
//                       style: "currency",
//                       currency: "VND",
//                     }).format(MAX_TOTAL_AMOUNT)}
//                   </p>
//                 )}
                
//                 <button 
//                   className="checkout-btn" 
//                   data-cy="checkout-btn" 
//                   onClick={handlePaymentClick}
//                   disabled={isOverLimit}
//                   style={{
//                     opacity: isOverLimit ? 0.5 : 1,
//                     cursor: isOverLimit ? 'not-allowed' : 'pointer'
//                   }}
//                 >
//                   Tiến hành thanh toán
//                 </button>
                
//                 <a href="/thucdon" data-cy="back-menu-btn" className="continue-shopping">
//                   ← Tiếp tục mua hàng
//                 </a>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {showConfirmModal && (
//         <div className="modal-overlay" onClick={() => setShowConfirmModal(false)} data-cy="confirm-clear-modal">
//           <div className="modal-content" onClick={(e) => e.stopPropagation()}>
//             <h3>Xác nhận xóa giỏ hàng</h3>
//             <p>Bạn có chắc chắn muốn xóa tất cả sản phẩm trong giỏ hàng?</p>
//             <div className="modal-buttons">
//               <button 
//                 className="modal-btn cancel-btn"
//                 data-cy="cancel-clear-cart"
//                 onClick={() => setShowConfirmModal(false)}
//               >
//                 Hủy
//               </button>
//               <button 
//                 className="modal-btn confirm-btn"
//                 data-cy="confirm-clear-cart"
//                 onClick={handleClearCart}
//               >
//                 Xóa tất cả
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       <Footer />
//     </div>
//   );
// }

// export default Cart;

import { useState, useEffect } from "react";
import "./Cart.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleXmark, faPlus, faMinus, faTrash, faTicket, faTag } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import EmptyImg from "../images/emptyCart.png";

function Cart() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  
  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [showCouponList, setShowCouponList] = useState(false);
  
  const MAX_TOTAL_AMOUNT = 100000000; // 100 triệu VNĐ

  useEffect(() => {
    const storedUserId = localStorage.getItem("userID");
    console.log("UserID:", storedUserId);

    axios
      .get(`http://localhost:4000/api/cart/user/${storedUserId}`)
      .then((response) => {
        console.log("Cart data:", response.data);
        setCartItems(response.data.cart_items);
        setTotalAmount(response.data.total_amount);
      })
      .catch((error) => {
        console.error("Error fetching cart data:", error);
      });
      
    // Lấy danh sách coupon đang hoạt động
    fetchAvailableCoupons();
  }, []);

  const fetchAvailableCoupons = async () => {
    try {
      const response = await axios.get('http://localhost:4000/api/coupons/active/now');
      setAvailableCoupons(response.data);
    } catch (error) {
      console.error("Error fetching coupons:", error);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Vui lòng nhập mã giảm giá');
      return;
    }

    setIsApplyingCoupon(true);
    setCouponError('');
    const userId = localStorage.getItem("userID");
    const orderAmount = calculateSubtotal();

    try {
      const response = await axios.post('http://localhost:4000/api/coupons/validate', {
        coupon_code: couponCode.toUpperCase(),
        order_amount: orderAmount,
        user_id: userId
      });

      if (response.data.valid) {
        setAppliedCoupon(response.data.coupon);
        setCouponError('');
        alert('✅ Áp dụng mã giảm giá thành công!');
      }
    } catch (error) {
      console.error("Error applying coupon:", error);
      if (error.response && error.response.data) {
        setCouponError(error.response.data.message || 'Mã giảm giá không hợp lệ');
      } else {
        setCouponError('Không thể áp dụng mã giảm giá');
      }
      setAppliedCoupon(null);
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
  };

  const handleSelectCoupon = (coupon) => {
    setCouponCode(coupon.coupon_code);
    setShowCouponList(false);
  };

  const handlePaymentClick = async () => {
    const total = calculateTotal();
    
    // Kiểm tra giới hạn trước khi thanh toán
    if (total > MAX_TOTAL_AMOUNT) {
      alert(`Tổng đơn hàng vượt quá giới hạn cho phép (${new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(MAX_TOTAL_AMOUNT)}). Vui lòng giảm số lượng sản phẩm!`);
      return;
    }
    
    try {
      // Lưu thông tin coupon vào localStorage để sử dụng sau khi thanh toán thành công
      if (appliedCoupon) {
        localStorage.setItem('pendingCoupon', JSON.stringify({
          coupon_id: appliedCoupon.coupon_id,
          coupon_code: appliedCoupon.coupon_code,
          discount_amount: appliedCoupon.discount_amount
        }));
      } else {
        localStorage.removeItem('pendingCoupon');
      }
      
      const response = await fetch("http://localhost:4000/api/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          total_amount: total,
          coupon_code: appliedCoupon ? appliedCoupon.coupon_code : null,
          discount_amount: appliedCoupon ? appliedCoupon.discount_amount : 0
        }),
      });
      navigate("/thanhtoan");
    } catch (error) {
      alert("Đã có lỗi xảy ra trong quá trình thanh toán");
    }
  };

  const handleRemoveItem = async (cart_item_id) => {
    console.log("ID to delete:", cart_item_id);
    try {
      const response = await axios.delete(
        `http://localhost:4000/api/cart/items/${cart_item_id}`
      );
      console.log("Product removed:", response.data);
      
      const updatedItems = cartItems.filter((item) => item.cart_item_id !== cart_item_id);
      setCartItems(updatedItems);
      
      const newTotal = updatedItems.reduce((total, item) => {
        return total + (item.total_price || item.product_price * item.quantity);
      }, 0);      
      setTotalAmount(newTotal);
      
      // Kiểm tra lại coupon sau khi xóa sản phẩm
      if (appliedCoupon && newTotal < appliedCoupon.min_order_amount) {
        alert('Đơn hàng không đủ điều kiện áp dụng mã giảm giá. Mã đã bị xóa.');
        handleRemoveCoupon();
      }
    } catch (error) {
      console.error("Error removing item from cart:", error);
      alert("Không thể xóa sản phẩm khỏi giỏ hàng");
    }
  };

  const handleClearCart = async () => {
    const storedUserId = localStorage.getItem("userID");
    
    try {
      const response = await axios.delete(
        `http://localhost:4000/api/cart/${storedUserId}/clear`
      );
      
      console.log("Cart cleared:", response.data);
      
      setCartItems([]);
      setTotalAmount(0);
      setShowConfirmModal(false);
      handleRemoveCoupon();
      
      alert("Đã xóa tất cả sản phẩm khỏi giỏ hàng");
    } catch (error) {
      console.error("Error clearing cart:", error);
      alert("Không thể xóa giỏ hàng. Vui lòng thử lại!");
      setShowConfirmModal(false);
    }
  };

  const handleQuantityChange = async (cart_item_id, newQuantity) => {
    if (newQuantity < 1) return;
  
    // Tính toán tổng mới trước khi cập nhật
    const updatedItems = cartItems.map(item => {
      if (item.cart_item_id === cart_item_id) {
        let optionsTotalPrice = 0;
        const selectedOptions = parseOptions(item.selected_options);
        selectedOptions.forEach(opt => {
          optionsTotalPrice += Number(opt.option_price) || 0;
        });

        const itemPrice = Number(item.product_price) + optionsTotalPrice;

        return {
          ...item,
          quantity: newQuantity,
          total_price: itemPrice * newQuantity
        };
      }
      return item;
    });

    const newTotal = updatedItems.reduce(
      (sum, item) => sum + Number(item.total_price || 0),
      0
    );
    
    // Kiểm tra giới hạn
    if (newTotal > MAX_TOTAL_AMOUNT) {
      alert(`Không thể cập nhật số lượng`);
      return;
    }
  
    try {
      await axios.put(
        `http://localhost:4000/api/cart/items/${cart_item_id}`,
        { quantity: newQuantity }
      );
  
      setCartItems(updatedItems);
      setTotalAmount(newTotal);
      
      // Kiểm tra lại coupon sau khi thay đổi số lượng
      if (appliedCoupon && newTotal < appliedCoupon.min_order_amount) {
        alert('Đơn hàng không đủ điều kiện áp dụng mã giảm giá. Mã đã bị xóa.');
        handleRemoveCoupon();
      }
  
    } catch (error) {
      console.error("Error updating quantity:", error);
      alert("Không thể cập nhật số lượng");
    }
  };  

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const itemTotal = Number(item.total_price) || 0;
      return total + itemTotal;
    }, 0);
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    return appliedCoupon.discount_amount || 0;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount();
    return Math.max(0, subtotal - discount);
  };

  const parseOptions = (options) => {
    if (!options || !Array.isArray(options)) return [];
    return options;
  };

  if (cartItems.length === 0) {
    return (
      <div>
        <div className="header">
          <Header />
        </div>
        <div className="no-item-cart" data-cy="empty-cart">
          <img src={EmptyImg} alt="" />
          <p className="no-item-cart-text1">GIỎ HÀNG CỦA BẠN ĐANG TRỐNG</p>
          <p className="no-item-cart-text2">Khám phá thực đơn của chúng tôi để thêm một số món ngon vào giỏ hàng của bạn.</p>
          <a className="no-item-cart-btn" href="/thucdon">Khám phá thực đơn</a>
        </div>
        <div>
          <Footer />
        </div>
      </div>
    );
  }

  const currentSubtotal = calculateSubtotal();
  const currentDiscount = calculateDiscount();
  const currentTotal = calculateTotal();
  const isOverLimit = currentTotal > MAX_TOTAL_AMOUNT;

  return (
    <div>
      <div>
        <Header />
      </div>
      
      <div className="cart-page" data-cy="cart-page">
        <div className="cart-container">
          <h1 className="cart-title">GIỎ HÀNG CỦA BẠN</h1>
          
          {/* Cảnh báo vượt giới hạn */}
          {isOverLimit && (
            <div className="cart-warning" style={{
              backgroundColor: '#fff3cd',
              border: '1px solid #ffc107',
              borderRadius: '8px',
              padding: '15px',
              marginBottom: '20px',
              color: '#856404'
            }}>
              ⚠️ Tổng đơn hàng vượt quá giới hạn cho phép ({new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(MAX_TOTAL_AMOUNT)}). Vui lòng giảm số lượng sản phẩm để tiếp tục thanh toán.
            </div>
          )}
          
          <div className="cart-layout">
            <div className="cart-items-section" data-cy="cart-items">
              <div className="cart-items-header">
                <span className="items-count">{cartItems.length} sản phẩm</span>
                <button 
                  className="clear-cart-btn"
                  data-cy="clear-cart-btn"
                  onClick={() => setShowConfirmModal(true)}
                >
                  <FontAwesomeIcon icon={faTrash} />
                  <span>Xóa tất cả</span>
                </button>
              </div>
              
              {cartItems.map((item) => {
                const selectedOptions = parseOptions(item.selected_options);
                return (
                  <div key={item.cart_item_id} className="cart-item-card" data-cy="cart-item">
                    <div className="item-image">
                      <img 
                        src={item.product_image 
                          ? `http://localhost:4000/uploads/product/${item.product_image}` 
                          : "https://via.placeholder.com/120"
                        } 
                        alt={item.product_name} 
                      />
                    </div>
                    
                    <div className="item-details">
                      <h3 className="item-name">{item.product_name}</h3>
                      <p className="item-price">
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(item.product_price)}
                      </p>
                      
                      {selectedOptions.length > 0 && (
                        <div className="item-options">
                          {selectedOptions.map((option, index) => (
                            <div key={index} className="option-detail">
                              <span className="option-group-name">{option.group_name}:</span>
                              <span className="option-name">{option.option_name}</span>
                              {parseFloat(option.option_price) > 0 && (
                                <span className="option-price-small">
                                  (+{new Intl.NumberFormat("vi-VN", {
                                    style: "currency",
                                    currency: "VND",
                                  }).format(parseFloat(option.option_price))})
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      
                      <div className="quantity-controls">
                        <button 
                          className="qty-btn"
                          data-cy="decrease-qty"
                          onClick={() => handleQuantityChange(item.cart_item_id, item.quantity - 1)}
                        >
                          <FontAwesomeIcon icon={faMinus} />
                        </button>
                        <span className="quantity-display" data-cy="item-quantity">{item.quantity}</span>
                        <button 
                          className="qty-btn"
                          data-cy="increase-qty"
                          onClick={() => handleQuantityChange(item.cart_item_id, item.quantity + 1)}
                        >
                          <FontAwesomeIcon icon={faPlus} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="item-right">
                      <button 
                        className="remove-btn"
                        data-cy="remove-item"
                        onClick={() => handleRemoveItem(item.cart_item_id)}
                      >
                        <FontAwesomeIcon icon={faCircleXmark} />
                      </button>
                      <p className="item-total">
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(item.total_price || item.product_price * item.quantity)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="cart-summary-section" data-cy="cart-summary">
              <div className="summary-card">
                <h2 className="summary-title">Tổng đơn hàng</h2>
                
                {/* Phần nhập mã giảm giá */}
                <div className="coupon-section">
                  <div className="coupon-input-wrapper">
                    <FontAwesomeIcon icon={faTicket} className="coupon-icon" />
                    <input
                      type="text"
                      className="coupon-input"
                      placeholder="Nhập mã giảm giá"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      disabled={appliedCoupon !== null}
                    />
                    {!appliedCoupon ? (
                      <button 
                        className="apply-coupon-btn"
                        onClick={handleApplyCoupon}
                        disabled={isApplyingCoupon}
                      >
                        {isApplyingCoupon ? 'Đang áp dụng...' : 'Áp dụng'}
                      </button>
                    ) : (
                      <button 
                        className="remove-coupon-btn"
                        onClick={handleRemoveCoupon}
                      >
                        Xóa
                      </button>
                    )}
                  </div>
                  
                  {couponError && (
                    <p className="coupon-error">❌ {couponError}</p>
                  )}
                  
                  {appliedCoupon && (
                    <div className="applied-coupon-info">
                      <FontAwesomeIcon icon={faTag} />
                      <span>Mã <strong>{appliedCoupon.coupon_code}</strong> đã được áp dụng</span>
                    </div>
                  )}
                  
                  {/* Hiển thị danh sách coupon có sẵn */}
                  {availableCoupons.length > 0 && !appliedCoupon && (
                    <div className="available-coupons">
                      <button 
                        className="toggle-coupons-btn"
                        onClick={() => setShowCouponList(!showCouponList)}
                      >
                        {showCouponList ? '▼' : '▶'} Mã giảm giá khả dụng ({availableCoupons.length})
                      </button>
                      
                      {showCouponList && (
                        <div className="coupons-list">
                          {availableCoupons.map((coupon) => (
                            <div 
                              key={coupon.coupon_id} 
                              className="coupon-item"
                              onClick={() => handleSelectCoupon(coupon)}
                            >
                              <div className="coupon-item-header">
                                <strong>{coupon.coupon_code}</strong>
                                <span className="coupon-discount">
                                  {coupon.discount_type === 'percentage' 
                                    ? `-${coupon.discount_value}%` 
                                    : `-${new Intl.NumberFormat("vi-VN").format(coupon.discount_value)}đ`}
                                </span>
                              </div>
                              <p className="coupon-description">{coupon.coupon_description}</p>
                              {coupon.min_order_amount > 0 && (
                                <p className="coupon-condition">
                                  Đơn tối thiểu: {new Intl.NumberFormat("vi-VN", {
                                    style: "currency",
                                    currency: "VND",
                                  }).format(coupon.min_order_amount)}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                
                <div className="summary-divider"></div>
                
                <div className="summary-row">
                  <span>Tạm tính:</span>
                  <span data-cy="cart-subtotal">
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(currentSubtotal)}
                  </span>
                </div>
                
                {appliedCoupon && currentDiscount > 0 && (
                  <div className="summary-row discount-row">
                    <span>Giảm giá:</span>
                    <span className="discount-amount">
                      -{new Intl.NumberFormat("vi-VN", {
                        style: "currency",
                        currency: "VND",
                      }).format(currentDiscount)}
                    </span>
                  </div>
                )}
                
                <div className="summary-row">
                  <span>Vận chuyển:</span>
                  <span className="free-shipping">Miễn phí</span>
                </div>
                
                <div className="summary-divider"></div>
                
                <div className="summary-row total-row">
                  <span>Tổng cộng:</span>
                  <span className="total-amount" data-cy="cart-total" style={{ color: isOverLimit ? '#dc3545' : 'inherit' }}>
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(currentTotal)}
                  </span>
                </div>
                
                {appliedCoupon && currentDiscount > 0 && (
                  <p className="savings-info">
                    🎉 Bạn tiết kiệm được {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(currentDiscount)}!
                  </p>
                )}
                
                {isOverLimit && (
                  <p style={{ 
                    fontSize: '12px', 
                    color: '#dc3545', 
                    marginTop: '10px',
                    textAlign: 'center'
                  }}>
                    Giới hạn: {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(MAX_TOTAL_AMOUNT)}
                  </p>
                )}
                
                <button 
                  className="checkout-btn" 
                  data-cy="checkout-btn" 
                  onClick={handlePaymentClick}
                  disabled={isOverLimit}
                  style={{
                    opacity: isOverLimit ? 0.5 : 1,
                    cursor: isOverLimit ? 'not-allowed' : 'pointer'
                  }}
                >
                  Tiến hành thanh toán
                </button>
                
                <a href="/thucdon" data-cy="back-menu-btn" className="continue-shopping">
                  ← Tiếp tục mua hàng
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showConfirmModal && (
        <div className="modal-overlay" onClick={() => setShowConfirmModal(false)} data-cy="confirm-clear-modal">
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Xác nhận xóa giỏ hàng</h3>
            <p>Bạn có chắc chắn muốn xóa tất cả sản phẩm trong giỏ hàng?</p>
            <div className="modal-buttons">
              <button 
                className="modal-btn cancel-btn"
                data-cy="cancel-clear-cart"
                onClick={() => setShowConfirmModal(false)}
              >
                Hủy
              </button>
              <button 
                className="modal-btn confirm-btn"
                data-cy="confirm-clear-cart"
                onClick={handleClearCart}
              >
                Xóa tất cả
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default Cart;