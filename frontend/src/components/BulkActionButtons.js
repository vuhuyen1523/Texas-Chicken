import React from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faEraser } from "@fortawesome/free-solid-svg-icons";
import "./BulkActionButtons.css";

function BulkActionButtons({ 
  data,
  selectedIds,             
  onDelete,                
  onClearSelection,        
  idField = 'id',          
  exportFileName = 'data', 
  sheetName = 'Data',      
  messages = {             
    selectExport: 'Vui lòng chọn ít nhất 1 mục để xuất!',
    selectDelete: 'Vui lòng chọn ít nhất 1 mục để xóa!',
    confirmDelete: 'Bạn có chắc muốn xóa các mục đã chọn không?'
  }
}) {
  const exportSelected = () => {
    if (selectedIds.length === 0) {
      alert(messages.selectExport);
      return;
    }

    // Lọc data dựa trên selectedIds
    const selectedData = data.filter((item) =>
      selectedIds.includes(item[idField])
    );

    // Tạo Excel file
    const worksheet = XLSX.utils.json_to_sheet(selectedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, `${exportFileName}.xlsx`);
  };

  const deleteSelected = () => {
    if (selectedIds.length === 0) {
      alert(messages.selectDelete);
      return;
    }
    
    if (window.confirm(messages.confirmDelete)) {
      // Gọi function delete cho từng ID
      selectedIds.forEach((id) => onDelete(id));
      // Clear selection sau khi xóa
      onClearSelection([]);
    }
  };

  return (
    <div className="bulk-action-buttons">
      <button className="export-selected-btn" onClick={exportSelected}>
        <FontAwesomeIcon icon={faDownload} /> Xuất chọn
      </button>
      <button className="delete-selected-btn" onClick={deleteSelected}>
        <FontAwesomeIcon icon={faEraser} /> Xóa chọn
      </button>
    </div>
  );
}

export default BulkActionButtons;