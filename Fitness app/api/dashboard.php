<?php
require_once 'db.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$userId = $_SESSION['user_id'];
$action = $_GET['action'] ?? '';

if ($action === 'history') {
    $feature = $_GET['feature'] ?? '';
    $days = (int)($_GET['days'] ?? 14);

    if ($feature === 'mood') {
        $stmt = $pdo->prepare('SELECT log_date, average FROM mood_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY) ORDER BY log_date ASC');
        $stmt->execute([$userId, $days]);
        echo json_encode($stmt->fetchAll());
    } 
    elseif ($feature === 'water') {
        $stmt = $pdo->prepare('SELECT log_date, total, goal FROM water_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY) ORDER BY log_date ASC');
        $stmt->execute([$userId, $days]);
        echo json_encode($stmt->fetchAll());
    }
    elseif ($feature === 'meditation') {
        $stmt = $pdo->prepare('SELECT log_date, minutes FROM meditation_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY) ORDER BY log_date ASC');
        $stmt->execute([$userId, $days]);
        echo json_encode($stmt->fetchAll());
    }
    elseif ($feature === 'workout') {
        $stmt = $pdo->prepare('SELECT start_date as startDate, completed_days as completedDays FROM workout_plans WHERE user_id = ? ORDER BY id DESC LIMIT 1');
        $stmt->execute([$userId]);
        $plan = $stmt->fetch();
        if ($plan) {
            $plan['completedDays'] = json_decode($plan['completedDays'], true);
            echo json_encode([$plan]);
        } else {
            echo json_encode([]);
        }
    }
    elseif ($feature === 'habit') {
        $stmt = $pdo->prepare('SELECT name, start_date as startDate, days FROM habits WHERE user_id = ? ORDER BY id ASC');
        $stmt->execute([$userId]);
        $habits = $stmt->fetchAll();
        foreach ($habits as &$habit) {
            $habit['days'] = json_decode($habit['days'], true);
        }
        echo json_encode($habits);
    } else {
        echo json_encode(['error' => 'Invalid feature']);
    }
} else {
    echo json_encode(['error' => 'Invalid action']);
}
?>
