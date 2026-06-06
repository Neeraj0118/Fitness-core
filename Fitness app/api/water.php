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
    $stmt = $pdo->prepare('SELECT * FROM water_logs WHERE user_id = ? AND log_date = ?');
    $stmt->execute([$userId, $date]);
    $log = $stmt->fetch();
    if ($log) {
        echo json_encode($log);
    } else {
        echo json_encode(['goal' => 0, 'total' => 0, 'completed_at' => null]);
    }
} elseif ($action === 'save') {
    $data = json_decode(file_get_contents('php://input'), true);
    $date = $data['date'] ?? date('Y-m-d');
    $goal = (int)($data['goal'] ?? 0);
    $total = (int)($data['total'] ?? 0);
    $completedAt = $data['completedAt'] ?? null;

    $stmt = $pdo->prepare('
        INSERT INTO water_logs (user_id, log_date, goal, total, completed_at) 
        VALUES (?, ?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE goal = VALUES(goal), total = VALUES(total), completed_at = VALUES(completed_at)
    ');
    $stmt->execute([$userId, $date, $goal, $total, $completedAt]);
    echo json_encode(['success' => true]);
} elseif ($action === 'history') {
    $days = (int)($_GET['days'] ?? 14);
    $stmt = $pdo->prepare('SELECT log_date, total, goal FROM water_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY) ORDER BY log_date ASC');
    $stmt->execute([$userId, $days]);
    echo json_encode($stmt->fetchAll());
} else {
    echo json_encode(['error' => 'Invalid action']);
}
?>
