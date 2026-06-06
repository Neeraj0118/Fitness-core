<?php
require_once 'db.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$userId = $_SESSION['user_id'];
$action = $_GET['action'] ?? '';

if ($action === 'get') {
    $date = $_GET['date'] ?? date('Y-m-d');
    $stmt = $pdo->prepare('SELECT * FROM mood_logs WHERE user_id = ? AND log_date = ?');
    $stmt->execute([$userId, $date]);
    $log = $stmt->fetch();
    if ($log) {
        echo json_encode($log);
    } else {
        echo json_encode(['morning' => null, 'day' => null, 'night' => null, 'average' => null]);
    }
} elseif ($action === 'save') {
    $data = json_decode(file_get_contents('php://input'), true);
    $date = $data['date'] ?? date('Y-m-d');
    $morning = isset($data['morning']) ? (int)$data['morning'] : null;
    $day = isset($data['day']) ? (int)$data['day'] : null;
    $night = isset($data['night']) ? (int)$data['night'] : null;
    $average = isset($data['average']) ? (float)$data['average'] : null;

    $stmt = $pdo->prepare('
        INSERT INTO mood_logs (user_id, log_date, morning, day, night, average) 
        VALUES (?, ?, ?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE morning = VALUES(morning), day = VALUES(day), night = VALUES(night), average = VALUES(average)
    ');
    $stmt->execute([$userId, $date, $morning, $day, $night, $average]);
    echo json_encode(['success' => true]);
} elseif ($action === 'history') {
    $days = (int)($_GET['days'] ?? 14);
    $stmt = $pdo->prepare('SELECT log_date, average FROM mood_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY) ORDER BY log_date ASC');
    $stmt->execute([$userId, $days]);
    echo json_encode($stmt->fetchAll());
} else {
    echo json_encode(['error' => 'Invalid action']);
}
?>
