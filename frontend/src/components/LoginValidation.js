function validation(values, serverError = null) {
    let error = {};

    // ===== EMAIL =====
    if (!values.email) {
        error.email = "Email không được để trống";
    } else {
        const emailTrimmed = values.email.trim();

        if (/\s/.test(emailTrimmed)) {
            error.email = "Email không được chứa khoảng trắng";
        }
        else if ((emailTrimmed.match(/@/g) || []).length > 1) {
            error.email = "Email không được chứa nhiều hơn một ký tự @";
        }
        else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(emailTrimmed)) {
            error.email = "Email không hợp lệ";
        }
        else if (emailTrimmed.length > 45) {
            error.email = "Email vượt quá độ dài cho phép (55 ký tự)";
        }        
    }

    // ===== PASSWORD =====
    if (!values.password) {
        error.password = "Mật khẩu không được để trống";
    } 
    else if (values.password.length < 6) {
        error.password = "Mật khẩu phải có ít nhất 6 ký tự";
    } else if (values.password.length > 60) {
        error.password = "Mật khẩu không được vượt quá 60 ký tự";
        // 12345678910111213141516171819202122232425262728293031323334353637383940414243444546474849505152535455565758596061
    }

    if (serverError) {
        if (serverError.includes("Email không tồn tại")) {
            error.email = serverError;
        } 
        else if (serverError.includes("Sai mật khẩu")) {
            error.password = serverError;
        } 
        else {
            // Các lỗi chung như mất kết nối hoặc lỗi 500
            error.general = serverError; 
        }
    }

    return error;
}

export default validation;