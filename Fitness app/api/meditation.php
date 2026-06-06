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
    $stmt = $pdo->prepare('SELECT minutes FROM meditation_logs WHERE user_id = ? AND log_date = ?');
    $stmt->execute([$userId, $date]);
    $log = $stmt->fetch();
    if ($log) {
        echo json_encode($log);
    } else {
        echo json_encode(['minutes' => 0]);
    }
} elseif ($action === 'save') {
    $data = json_decode(file_get_contents('php://input'), true);
    $date = $data['date'] ?? date('Y-m-d');
    $minutes = (int)($data['minutes'] ?? 0);

    $stmt = $pdo->prepare('
        INSERT INTO meditation_logs (user_id, log_date, minutes) 
        VALUES (?, ?, ?) 
        ON DUPLICATE KEY UPDATE minutes = minutes + VALUES(minutes)
    ');
    $stmt->execute([$userId, $date, $minutes]);
    echo json_encode(['success' => true]);
} elseif ($action === 'history') {
    $days = (int)($_GET['days'] ?? 14);
    $stmt = $pdo->prepare('SELECT log_date, minutes FROM meditation_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY) ORDER BY log_date ASC');
    $stmt->execute([$userId, $days]);
    echo json_encode($stmt->fetchAll());
} else {
    echo json_encode(['error' => 'Invalid action']);
}
?>
