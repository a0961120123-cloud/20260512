let capture;
let bodyPose;
let poses = [];
let connections;
let earringImg; // 儲存耳環圖片的變數

function preload() {
  // 載入最新的 bodyPose 模型
  bodyPose = ml5.bodyPose();
  // 載入指定目錄下的耳環圖片
  earringImg = loadImage('pic/acc/acc1_ring.png');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  capture = createCapture(VIDEO);
  capture.size(640, 480);
  capture.hide();

  // 開始偵測影片中的姿勢
  bodyPose.detectStart(capture, gotPoses);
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

function drawEarring(keypoint, videoW, videoH) {
  if (keypoint && keypoint.confidence > 0.1) {
    // 將關鍵點座標從攝影機解析度映射到畫布上的影像顯示尺寸
    let ex = map(keypoint.x, 0, capture.width, -videoW / 2, videoW / 2);
    let ey = map(keypoint.y, 0, capture.height, -videoH / 2, videoH / 2);

    // 設定耳環顯示的寬度 (例如 40 像素)，高度則依圖片比例自動計算
    let imgW = 40; 
    let imgH = imgW * (earringImg.height / earringImg.width);
    
    push();
    imageMode(CENTER);
    // 將圖片繪製在耳垂位置，中心點往下平移一半的高度，使其頂部剛好掛在耳垂上
    image(earringImg, ex, ey + imgH / 2, imgW, imgH);
    pop();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
