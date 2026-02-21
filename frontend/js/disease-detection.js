// =====================================================
// Disease Detection JavaScript
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    initFileUpload();
    initScanButton();
});

// =====================================================
// File Upload Handler
// =====================================================
function initFileUpload() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const uploadContent = document.getElementById('uploadContent');
    const removeImage = document.getElementById('removeImage');
    const scanBtn = document.getElementById('scanBtn');
    
    if (!uploadArea || !fileInput) return;
    
    // Click to upload
    uploadArea.addEventListener('click', function(e) {
        if (e.target !== removeImage && !removeImage.contains(e.target)) {
            fileInput.click();
        }
    });
    
    // Drag and drop
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('drag-over');
    });
    
    uploadArea.addEventListener('dragleave', function() {
        this.classList.remove('drag-over');
    });
    
    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });
    
    // File input change
    fileInput.addEventListener('change', function() {
        if (this.files.length > 0) {
            handleFile(this.files[0]);
        }
    });
    
    // Remove image
    if (removeImage) {
        removeImage.addEventListener('click', function(e) {
            e.stopPropagation();
            fileInput.value = '';
            imagePreview.style.display = 'none';
            uploadContent.style.display = 'block';
            scanBtn.disabled = true;
        });
    }
    
    // Handle file
    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            showNotification('Please upload an image file', 'error');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) {
            showNotification('File size must be less than 5MB', 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            previewImg.src = e.target.result;
            uploadContent.style.display = 'none';
            imagePreview.style.display = 'block';
            scanBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    }
}

// =====================================================
// Scan Button Handler
// =====================================================
function initScanButton() {
    const scanBtn = document.getElementById('scanBtn');
    const scanningLoader = document.getElementById('scanningLoader');
    const resultsWidget = document.getElementById('resultsWidget');
    
    if (scanBtn) {
        scanBtn.addEventListener('click', function() {
            // Show loading
            this.style.display = 'none';
            scanningLoader.style.display = 'block';
            
            // Simulate AI processing
            setTimeout(function() {
                scanningLoader.style.display = 'none';
                resultsWidget.style.display = 'block';
                
                // Scroll to results
                resultsWidget.scrollIntoView({ behavior: 'smooth', block: 'start' });
                
                showNotification('Disease detected successfully!', 'success');
            }, 3000);
        });
    }
}