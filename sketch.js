let viewSize = 36; // 定義控制透視攝影機縮放距離的 viewSize 變數（預設值 36）
let lastTime = 0; // 記錄上一幀的時間戳記以計算幀間時間差
let isDragging = false; // 記錄目前是否正按住滑鼠左鍵拖曳
let prevMouseX = 0; // 記錄上一次滑鼠游標的 X 座標
let prevMouseY = 0; // 記錄上一次滑鼠游標的 Y 座標
let nameInput; // 宣告輸入玩家名字的 p5.js 文字輸入框
let shirtColorPicker; // 宣告調整玩家衣服顏色的 p5.js 選色器
let pantsColorPicker; // 宣告調整玩家褲子顏色的 p5.js 選色器
let stampStatusDiv; // 宣告顯示集章進度的文字區塊
let uiPanel; // 宣告左上角操作與換色介面容器

function setup() { // p5.js 初始化函式，程式啟動時執行一次
  noCanvas(); // 停用 p5.js 預設的 2D 畫布，改由 Three.js 建立 3D WebGL 畫布
  initThreeScene(viewSize); // 呼叫 scene.js 的初始化函式並傳入初始 viewSize
  createPlayerUI(); // 建立玩家操作說明、改名字、換色與集章進度介面
  lastTime = millis(); // 取得目前經過的毫秒數作為初始時間基準
} // 結束 setup 函式

function createPlayerUI() { // 建立左上角控制玩家名字、外觀顏色與顯示集章進度的 UI 面板
  uiPanel = createDiv(''); // 建立 p5.js 容器區塊
  uiPanel.position(16, 16); // 設定面板固定於視窗左上角
  uiPanel.style('background', 'rgba(255, 255, 255, 0.88)'); // 設定半透明白色背景
  uiPanel.style('padding', '12px 14px'); // 設定內距讓排版整齊
  uiPanel.style('border-radius', '10px'); // 設定圓角外觀
  uiPanel.style('box-shadow', '0 4px 12px rgba(0, 0, 0, 0.15)'); // 加入柔和陰影
  uiPanel.style('font-family', 'sans-serif'); // 設定無襯線字體
  uiPanel.style('font-size', '13px'); // 設定文字大小
  uiPanel.style('color', '#1e293b'); // 設定深藍灰色文字
  uiPanel.style('user-select', 'none'); // 防止拖曳時誤選文字

  const title = createDiv('玩家外觀設定'); // 建立面板標題文字
  title.parent(uiPanel); // 將標題放入面板容器中
  title.style('font-weight', 'bold'); // 設定粗體標題
  title.style('margin-bottom', '8px'); // 設定標題下方間距

  const nameRow = createDiv(''); // 建立玩家名字輸入列容器
  nameRow.parent(uiPanel); // 放入面板容器
  nameRow.style('display', 'flex'); // 使用彈性排版對齊標籤與輸入框
  nameRow.style('align-items', 'center'); // 垂直置中對齊
  nameRow.style('justify-content', 'space-between'); // 左右分散對齊
  nameRow.style('gap', '10px'); // 設定元素間距
  nameRow.style('margin-bottom', '8px'); // 設定下方間距

  const nameLabel = createSpan('玩家名字：'); // 建立玩家名字標籤
  nameLabel.parent(nameRow); // 放入名字輸入列
  nameInput = createInput('玩家 1'); // 建立預設文字為「玩家 1」的輸入框
  nameInput.parent(nameRow); // 放入名字輸入列
  nameInput.style('width', '92px'); // 設定輸入框寬度
  nameInput.style('padding', '3px 6px'); // 設定輸入框內距
  nameInput.style('border', '1px solid #cbd5e1'); // 設定淺灰邊框
  nameInput.style('border-radius', '5px'); // 設定圓角樣式
  nameInput.style('font-size', '12px'); // 設定輸入文字大小
  nameInput.input(() => { // 監聽輸入框文字即時變動事件
    setPlayerName(nameInput.value()); // 即時更新玩家頭上顯示的名字標籤
  }); // 結束名字輸入監聽

  const shirtRow = createDiv(''); // 建立衣服選色列容器
  shirtRow.parent(uiPanel); // 放入面板容器
  shirtRow.style('display', 'flex'); // 使用彈性排版對齊標籤與選色器
  shirtRow.style('align-items', 'center'); // 垂直置中對齊
  shirtRow.style('justify-content', 'space-between'); // 左右分散對齊
  shirtRow.style('gap', '10px'); // 設定元素間距
  shirtRow.style('margin-bottom', '6px'); // 設定列與列之間的間距

  const shirtLabel = createSpan('衣服顏色：'); // 建立衣服顏色標籤
  shirtLabel.parent(shirtRow); // 放入衣服選色列
  shirtColorPicker = createColorPicker('#ff595e'); // 建立預設紅色的衣服選色器
  shirtColorPicker.parent(shirtRow); // 放入衣服選色列
  shirtColorPicker.input(() => { // 監聽選色器數值即時變動事件
    setPlayerColors(shirtColorPicker.value(), pantsColorPicker.value()); // 即時更新 3D 玩家衣服與褲子顏色
  }); // 結束衣服選色監聽

  const pantsRow = createDiv(''); // 建立褲子選色列容器
  pantsRow.parent(uiPanel); // 放入面板容器
  pantsRow.style('display', 'flex'); // 使用彈性排版
  pantsRow.style('align-items', 'center'); // 垂直置中對齊
  pantsRow.style('justify-content', 'space-between'); // 左右分散對齊
  pantsRow.style('gap', '10px'); // 設定元素間距
  pantsRow.style('margin-bottom', '8px'); // 設定下方間距

  const pantsLabel = createSpan('褲子顏色：'); // 建立褲子顏色標籤
  pantsLabel.parent(pantsRow); // 放入褲子選色列
  pantsColorPicker = createColorPicker('#1d3557'); // 建立預設深藍色的褲子選色器
  pantsColorPicker.parent(pantsRow); // 放入褲子選色列
  pantsColorPicker.input(() => { // 監聽褲子選色器數值變動事件
    setPlayerColors(shirtColorPicker.value(), pantsColorPicker.value()); // 即時更新 3D 玩家衣服與褲子顏色
  }); // 結束褲子選色監聽

  stampStatusDiv = createDiv('集章進度：0 / 5'); // 建立顯示目前集章數量的文字區塊
  stampStatusDiv.parent(uiPanel); // 放入面板容器
  stampStatusDiv.style('font-weight', 'bold'); // 設定粗體突顯集章進度
  stampStatusDiv.style('color', '#d97706'); // 設定醒目琥珀橘色文字
  stampStatusDiv.style('margin-bottom', '8px'); // 設定下方間距

  const hint = createDiv('WASD / 方向鍵：移動玩家<br>走進地面黃圈即可蓋章<br>左鍵拖曳：旋轉地圖｜滾輪：縮放'); // 建立操作提示說明
  hint.parent(uiPanel); // 放入面板容器
  hint.style('font-size', '11px'); // 設定較小字體顯示提示
  hint.style('color', '#475569'); // 設定淺灰藍色提示文字
  hint.style('line-height', '1.45'); // 設定行高增加可讀性

  uiPanel.elt.addEventListener('mousedown', (e) => e.stopPropagation()); // 點擊面板時阻止事件冒泡避免觸發地圖旋轉
  uiPanel.elt.addEventListener('wheel', (e) => e.stopPropagation()); // 在面板上滾動時阻止事件冒泡
} // 結束 createPlayerUI 函式

function draw() { // p5.js 主繪圖迴圈，每秒自動執行約 60 次
  const now = millis(); // 取得當前時間（毫秒）
  const deltaTime = (now - lastTime) / 1000.0; // 計算距離上一幀的時間差並換算為秒
  lastTime = now; // 更新上一幀時間戳記

  handlePlayerInput(deltaTime); // 處理鍵盤 WASD 與方向鍵的玩家移動輸入
  updateScene(deltaTime); // 呼叫 scene.js 的更新函式推動水面、客機、集章圈與路人移動
  if (stampStatusDiv) { // 若集章進度區塊已建立則同步更新顯示文字
    const count = getCollectedStampCount(); // 取得目前已收集的集章數量
    stampStatusDiv.html(count === 5 ? '集章進度：5 / 5（已完成！）' : `集章進度：${count} / 5`); // 更新面板上的集章文字
    stampStatusDiv.style('color', count === 5 ? '#059669' : '#d97706'); // 集滿 5 個時改為綠色顯示
  } // 結束集章進度顯示更新
  renderThreeScene(); // 呼叫 scene.js 的渲染函式繪製最新 3D 畫面
} // 結束 draw 函式

function handlePlayerInput(deltaTime) { // 讀取鍵盤按鍵狀態並驅動 3D 玩家移動
  if (document.activeElement && document.activeElement.tagName === 'INPUT') { // 若目前正在輸入框打字
    movePlayer(0, 0, deltaTime); // 暫停玩家移動避免打字時誤觸 WASD 移動角色
    return; // 直接返回不處理移動按鍵
  } // 結束輸入框焦點檢查

  let moveForward = 0; // 初始化前後移動分量（1 為前進，-1 為後退）
  let moveRight = 0; // 初始化左右移動分量（1 為向右，-1 為向左）

  if (keyIsDown(87) || keyIsDown(UP_ARROW)) moveForward += 1; // 按下 W 鍵或上方向鍵時向前移動
  if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) moveForward -= 1; // 按下 S 鍵或下方向鍵時向後移動
  if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) moveRight -= 1; // 按下 A 鍵或左方向鍵時向左移動
  if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) moveRight += 1; // 按下 D 鍵或右方向鍵時向右移動

  movePlayer(moveForward, moveRight, deltaTime); // 呼叫 scene.js 的玩家移動函式更新位置與動畫
} // 結束 handlePlayerInput 函式

function mousePressed() { // p5.js 滑鼠按下事件監聽函式
  if (mouseButton === LEFT) { // 判斷是否按下滑鼠左鍵
    isDragging = true; // 標記進入拖曳狀態
    prevMouseX = mouseX; // 記錄按下時的滑鼠 X 座標
    prevMouseY = mouseY; // 記錄按下時的滑鼠 Y 座標
  } // 結束左鍵判斷
} // 結束 mousePressed 函式

function mouseDragged() { // p5.js 滑鼠拖曳事件監聽函式
  if (isDragging && mouseButton === LEFT) { // 確認正在按住滑鼠左鍵並拖曳
    const dx = mouseX - prevMouseX; // 計算滑鼠水平移動距離
    const dy = mouseY - prevMouseY; // 計算滑鼠垂直移動距離
    prevMouseX = mouseX; // 更新紀錄的滑鼠 X 座標
    prevMouseY = mouseY; // 更新紀錄的滑鼠 Y 座標
    rotateCameraBy(dx, dy); // 呼叫 scene.js 函式轉動地圖視角
  } // 結束拖曳判斷
} // 結束 mouseDragged 函式

function mouseReleased() { // p5.js 滑鼠放開事件監聽函式
  isDragging = false; // 結束拖曳狀態
} // 結束 mouseReleased 函式

function mouseWheel(event) { // p5.js 滑鼠滾輪事件監聽函式
  viewSize += event.delta * 0.025; // 根據滾輪滾動量增減 viewSize 數值
  viewSize = constrain(viewSize, 14, 75); // 使用 p5.js 的 constrain 限制 viewSize 縮放範圍
  updateCameraView(viewSize); // 立即更新 Three.js 透視攝影機的位置實現縮放效果
  return false; // 回傳 false 防止瀏覽器頁面跟著上下捲動
} // 結束 mouseWheel 函式

function windowResized() { // p5.js 視窗尺寸變更事件監聽函式
  resizeThreeScene(windowWidth, windowHeight); // 通知 Three.js 同步更新攝影機比例與畫布大小
} // 結束 windowResized 函式