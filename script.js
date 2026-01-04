// 交互式地图主脚本
let hotspotData = [];

// 缩放和拖拽相关变量
let scale = 1;
let translateX = 0;
let translateY = 0;
let isDragging = false;
let hasMoved = false;
let startDragX = 0;
let startDragY = 0;
let mouseDownX = 0;
let mouseDownY = 0;
const minScale = 0.5;
const maxScale = 5;
const scaleStep = 0.2;
const dragThreshold = 5; // 移动超过5像素才算拖拽

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    loadConfig();
    initializeZoomAndDrag();
});

// 加载配置文件
async function loadConfig() {
    try {
        showLoading(true);
        const response = await fetch('config.json');
        hotspotData = await response.json();
        initializeHotspots();
        showLoading(false);
    } catch (error) {
        console.error('加载配置文件失败:', error);
        alert('配置文件加载失败，请使用本地服务器打开此页面');
        showLoading(false);
    }
}

// 初始化热区
function initializeHotspots() {
    const hotspotsContainer = document.getElementById('hotspots');
    const mapImage = document.getElementById('mapImage');
    
    // 清空现有热区
    hotspotsContainer.innerHTML = '';
    
    // 等待图片加载完成
    if (mapImage.complete) {
        adjustHotspotsContainer();
        createHotspots();
    } else {
        mapImage.addEventListener('load', () => {
            adjustHotspotsContainer();
            createHotspots();
        });
    }
}

// 调整热区容器以匹配实际图片显示区域
function adjustHotspotsContainer() {
    const mapImage = document.getElementById('mapImage');
    const hotspotsContainer = document.getElementById('hotspots');
    const container = document.getElementById('mapContainer');
    
    // 获取容器尺寸
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;
    
    // 获取图片原始尺寸
    const imgWidth = mapImage.naturalWidth;
    const imgHeight = mapImage.naturalHeight;
    
    // 计算 object-fit: contain 后的实际显示尺寸
    const containerRatio = containerWidth / containerHeight;
    const imgRatio = imgWidth / imgHeight;
    
    let displayWidth, displayHeight, offsetX, offsetY;
    
    if (imgRatio > containerRatio) {
        // 图片更宽，以宽度为准
        displayWidth = containerWidth;
        displayHeight = containerWidth / imgRatio;
        offsetX = 0;
        offsetY = (containerHeight - displayHeight) / 2;
    } else {
        // 图片更高，以高度为准
        displayWidth = containerHeight * imgRatio;
        displayHeight = containerHeight;
        offsetX = (containerWidth - displayWidth) / 2;
        offsetY = 0;
    }
    
    // 调整热区容器的位置和大小以匹配实际图片
    hotspotsContainer.style.left = offsetX + 'px';
    hotspotsContainer.style.top = offsetY + 'px';
    hotspotsContainer.style.width = displayWidth + 'px';
    hotspotsContainer.style.height = displayHeight + 'px';
}

// 创建热区元素
function createHotspots() {
    const hotspotsContainer = document.getElementById('hotspots');
    
    hotspotData.forEach(hotspot => {
        const hotspotElement = document.createElement('div');
        hotspotElement.className = 'hotspot';
        hotspotElement.style.left = hotspot.position.x;
        hotspotElement.style.top = hotspot.position.y;
        hotspotElement.style.width = hotspot.position.width;
        hotspotElement.style.height = hotspot.position.height;
        
        const areaElement = document.createElement('div');
        areaElement.className = 'hotspot-area';
        
        const labelElement = document.createElement('div');
        labelElement.className = 'hotspot-label';
        labelElement.textContent = hotspot.name;
        
        areaElement.appendChild(labelElement);
        hotspotElement.appendChild(areaElement);
        
        // 添加点击事件
        hotspotElement.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!hasMoved) {
                showModal(hotspot);
            }
        });
        
        hotspotsContainer.appendChild(hotspotElement);
    });
}

// 初始化缩放和拖拽功能
function initializeZoomAndDrag() {
    const mapContainer = document.getElementById('mapContainer');
    const mapImage = document.getElementById('mapImage');
    const hotspotsContainer = document.getElementById('hotspots');
    
    // 动态切换鼠标样式
    mapContainer.addEventListener('mousemove', function(e) {
        if (!isDragging) {
            if (e.target.closest('.hotspot')) {
                mapContainer.classList.remove('grab-cursor');
            } else {
                mapContainer.classList.add('grab-cursor');
            }
        }
    });
    
    // 鼠标滚轮缩放
    mapContainer.addEventListener('wheel', function(e) {
        e.preventDefault();
        
        const delta = e.deltaY > 0 ? -scaleStep : scaleStep;
        const newScale = Math.min(Math.max(scale + delta, minScale), maxScale);
        
        if (newScale !== scale) {
            scale = newScale;
            updateTransform();
            updateZoomLevel();
        }
    }, { passive: false });
    
    // 鼠标拖拽
    mapContainer.addEventListener('mousedown', function(e) {
        // 如果点击的是热区，不启动拖拽
        if (e.target.closest('.hotspot')) {
            return;
        }
        
        isDragging = true;
        hasMoved = false;
        mouseDownX = e.clientX;
        mouseDownY = e.clientY;
        startDragX = e.clientX - translateX;
        startDragY = e.clientY - translateY;
    });
    
    document.addEventListener('mousemove', function(e) {
        if (!isDragging) return;
        
        const deltaX = Math.abs(e.clientX - mouseDownX);
        const deltaY = Math.abs(e.clientY - mouseDownY);
        
        // 移动超过阈值才算拖拽
        if (deltaX > dragThreshold || deltaY > dragThreshold) {
            hasMoved = true;
            mapContainer.classList.add('dragging');
            translateX = e.clientX - startDragX;
            translateY = e.clientY - startDragY;
            updateTransform();
        }
    });
    
    document.addEventListener('mouseup', function() {
        if (isDragging) {
            isDragging = false;
            mapContainer.classList.remove('dragging');
            // 短暂延迟重置 hasMoved，避免点击事件被拦截
            setTimeout(() => {
                hasMoved = false;
            }, 50);
        }
    });
    
    // 触摸支持（移动端）
    let touchStartDistance = 0;
    let touchStartScale = 1;
    
    mapContainer.addEventListener('touchstart', function(e) {
        if (e.touches.length === 2) {
            // 双指缩放
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            touchStartDistance = Math.sqrt(dx * dx + dy * dy);
            touchStartScale = scale;
        } else if (e.touches.length === 1) {
            // 单指拖拽
            if (!e.target.closest('.hotspot')) {
                isDragging = true;
                startDragX = e.touches[0].clientX - translateX;
                startDragY = e.touches[0].clientY - translateY;
            }
        }
    });
    
    mapContainer.addEventListener('touchmove', function(e) {
        e.preventDefault();
        
        if (e.touches.length === 2) {
            // 双指缩放
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const newScale = Math.min(Math.max(touchStartScale * (distance / touchStartDistance), minScale), maxScale);
            
            if (newScale !== scale) {
                scale = newScale;
                updateTransform();
                updateZoomLevel();
            }
        } else if (e.touches.length === 1 && isDragging) {
            // 单指拖拽
            translateX = e.touches[0].clientX - startDragX;
            translateY = e.touches[0].clientY - startDragY;
            updateTransform();
        }
    }, { passive: false });
    
    mapContainer.addEventListener('touchend', function() {
        isDragging = false;
    });
    
    // 缩放按钮
    document.getElementById('zoomIn').addEventListener('click', function() {
        scale = Math.min(scale + scaleStep, maxScale);
        updateTransform();
        updateZoomLevel();
    });
    
    document.getElementById('zoomOut').addEventListener('click', function() {
        scale = Math.max(scale - scaleStep, minScale);
        updateTransform();
        updateZoomLevel();
    });
    
    document.getElementById('zoomReset').addEventListener('click', function() {
        scale = 1;
        translateX = 0;
        translateY = 0;
        updateTransform();
        updateZoomLevel();
    });
}

// 更新变换
function updateTransform() {
    const mapImage = document.getElementById('mapImage');
    const hotspotsContainer = document.getElementById('hotspots');
    
    const transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    mapImage.style.transform = transform;
    hotspotsContainer.style.transform = transform;
}

// 更新缩放级别显示
function updateZoomLevel() {
    const zoomLevelElement = document.querySelector('.zoom-level');
    zoomLevelElement.textContent = Math.round(scale * 100) + '%';
}

// 显示模态框
function showModal(hotspot) {
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    
    modalTitle.textContent = hotspot.content.title;
    
    let bodyHTML = '';
    
    if (hotspot.content.description) {
        bodyHTML += `<p><strong>简介：</strong>${hotspot.content.description}</p>`;
    }
    
    if (hotspot.content.details && hotspot.content.details.length > 0) {
        bodyHTML += '<ul>';
        hotspot.content.details.forEach(detail => {
            bodyHTML += `<li>${detail}</li>`;
        });
        bodyHTML += '</ul>';
    }
    
    if (hotspot.content.address) {
        bodyHTML += `<p><strong>地址：</strong>${hotspot.content.address}</p>`;
    }
    
    if (hotspot.content.contact) {
        bodyHTML += `<p><strong>联系方式：</strong>${hotspot.content.contact}</p>`;
    }
    
    modalBody.innerHTML = bodyHTML;
    modal.style.display = 'block';
    
    // 添加动画类
    modal.querySelector('.modal-content').style.animation = 'slideDown 0.4s ease';
}

// 关闭模态框
const modal = document.getElementById('modal');
const closeBtn = document.getElementsByClassName('close')[0];

closeBtn.onclick = function() {
    modal.style.display = 'none';
}

window.onclick = function(event) {
    if (event.target == modal) {
        modal.style.display = 'none';
    }
}

// ESC键关闭模态框
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape' && modal.style.display === 'block') {
        modal.style.display = 'none';
    }
});

// 显示/隐藏加载提示
function showLoading(show) {
    const loading = document.getElementById('loading');
    loading.style.display = show ? 'block' : 'none';
}

// 响应式处理 - 窗口大小改变时重新计算热区位置
let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        adjustHotspotsContainer();
        console.log('窗口大小已调整，热区已重新对齐');
    }, 250);
});
