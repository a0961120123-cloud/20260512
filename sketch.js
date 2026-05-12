let capture;
let bodyPose;
let handPose; // 新增手勢辨識模型變數
let poses = [];
let hands = []; // 儲存手部偵測結果
let earringImages = []; // 儲存五種耳環圖片
let currentEarringIndex = 0; // 目前顯示的耳環索引 (0-4)

function preload() {
  // 載入最新的 bodyPose 模型
  bodyPose = ml5.bodyPose();
  // 載入手勢辨識模型
  handPose = ml5.handPose();

  // 載入五張耳環圖片
  earringImages[0] = loadImage('PIC/acc1_ring.png');
  earringImages[1] = loadImage('PIC/acc2_pearl.png');
  earringImages[2] = loadImage('PIC/acc3_tassel.png');
  earringImages[3] = loadImage('PIC/acc4_jade.png');
  earringImages[4] = loadImage('PIC/acc5_phoenix.png');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  capture = createCapture(VIDEO);
  capture.size(640, 480);
  capture.hide();

  // 開始偵測影片中的姿勢
  bodyPose.detectStart(capture, gotPoses);
  // 開始偵測影片中的手勢
  handPose.detectStart(capture, gotHands);
}

function gotHands(results) {
  hands = results;
}

function gotPoses(results) {
  poses = results;
}

function draw() {
  background('#e7c6ff');

  // 在全螢幕畫布上方置中顯示文字
  fill(0); // 設定文字顏色為黑色
  textSize(28);
  textAlign(CENTER, TOP);
  text("414730910陳益宏", width / 2, 20);
  text("作品為影像辨識_耳環臉譜", width / 2, 60);

  // 根據手勢計算手指數量並切換耳環
  if (hands.length > 0) {
    let count = countFingers(hands[0]);
    // 如果偵測到 1~5 隻手指，切換對應的耳環 (index 0~4)
    if (count >= 1 && count <= 5) {
      currentEarringIndex = count - 1;
    }
    // 顯示目前選擇的耳環提示
    textSize(20);
    text("目前選擇: 第 " + (currentEarringIndex + 1) + " 款耳環", width / 2, 100);
  }

  let videoW = width * 0.5;
  let videoH = height * 0.5;

  push();
  // 將座標原點移至畫布中心，並進行水平翻轉（鏡像）
  translate(width / 2, height / 2);
  scale(-1, 1);
  // 因為座標已位移至中心，影像需向左上偏移一半寬高來達成置中
  image(capture, -videoW / 2, -videoH / 2, videoW, videoH);

  // 繪製耳環效果
  if (poses.length > 0) {
    let pose = poses[0];
    // 取得左右耳關鍵點
    drawEarring(pose.left_ear, videoW, videoH);
    drawEarring(pose.right_ear, videoW, videoH);
  }
  pop();
}

function countFingers(hand) {
  let count = 0;
  // 簡單的判斷邏輯：指尖 (tip) 的 Y 座標是否高於關節 (pip) 的 Y 座標 (座標值越小代表越高)
  // 食指、中指、無名指、小指
  if (hand.index_finger_tip.y < hand.index_finger_pip.y) count++;
  if (hand.middle_finger_tip.y < hand.middle_finger_pip.y) count++;
  if (hand.ring_finger_tip.y < hand.ring_finger_pip.y) count++;
  if (hand.pinky_finger_tip.y < hand.pinky_finger_pip.y) count++;
  
  // 大拇指判斷 (相對於 MCP 關節的高度)
  if (hand.thumb_tip.y < hand.thumb_mcp.y) count++;
  
  return count;
}

function drawEarring(keypoint, videoW, videoH) {
  if (keypoint && keypoint.confidence > 0.1) {
    // 取得目前手勢對應的耳環圖片
    let img = earringImages[currentEarringIndex];

    // 確保圖片已載入，避免寬度為 0 導致計算錯誤
    if (!img || img.width <= 1) return;

    // 將關鍵點座標從攝影機解析度映射到畫布上的影像顯示尺寸
    let ex = map(keypoint.x, 0, capture.width, -videoW / 2, videoW / 2);
    let ey = map(keypoint.y, 0, capture.height, -videoH / 2, videoH / 2);

    // 設定耳環顯示的寬度 (約影像寬度的 8%)，高度依比例計算
    let imgW = videoW * 0.08; 
    let imgH = imgW * (img.height / img.width);

    // 計算比率位移：往外 20% (imgW * 0.2)，往上 15% (imgH * 0.15)
    // 在鏡像坐標系中，ex > 0 代表左耳，ex < 0 代表右耳
    let shiftX = (ex > 0 ? 0.2 : -0.2) * imgW;
    let shiftY = -0.15 * imgH;
    
    push();
    imageMode(CENTER);
    // 繪製耳環：以耳垂為準，加上位移，並向下偏移半個高度使頂端對齊耳垂
    image(img, ex + shiftX, ey + shiftY + (imgH / 2), imgW, imgH);
    pop();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
