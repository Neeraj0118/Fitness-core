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
    $stmt = $pdo->prepare('SELECT id, goal, start_date as startDate, completed_days as completedDays FROM workout_plans WHERE user_id = ? ORDER BY id DESC LIMIT 1');
    $stmt->execute([$userId]);
    $plan = $stmt->fetch();
    
    if ($plan) {
        $plan['completedDays'] = json_decode($plan['completedDays'], true);
        echo json_encode($plan);
    } else {
        echo json_encode(['goal' => null, 'startDate' => null, 'completedDays' => []]);
    }
} elseif ($action === 'create') {
    $data = json_decode(file_get_contents('php://input'), true);
    $goal = $data['goal'] ?? '';
    $startDate = $data['startDate'] ?? date('Y-m-d');
    $completedDays = json_encode(array_fill(0, 7, false));

    // Delete existing plan for this user (only 1 active plan at a time)
    $pdo->prepare('DELETE FROM workout_plans WHERE user_id = ?')->execute([$userId]);

    $stmt = $pdo->prepare('INSERT INTO workout_plans (user_id, goal, start_date, completed_days) VALUES (?, ?, ?, ?)');
    if ($stmt->execute([$userId, $goal, $startDate, $completedDays])) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['error' => 'Failed to create plan']);
    }
} elseif ($action === 'update_day') {
    $data = json_decode(file_get_contents('php://input'), true);
    $dayIndex = (int)$data['dayIndex'];
    
    $stmt = $pdo->prepare('SELECT id, completed_days FROM workout_plans WHERE user_id = ? ORDER BY id DESC LIMIT 1');
    $stmt->execute([$userId]);
    $plan = $stmt->fetch();
    
    if ($plan) {
        $days = json_decode($plan['completed_days'], true);
        $days[$dayIndex] = !$days[$dayIndex];
        
        $updateStmt = $pdo->prepare('UPDATE workout_plans SET completed_days = ? WHERE id = ?');
        $updateStmt->execute([json_encode($days), $plan['id']]);
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['error' => 'Plan not found']);
    }
} else {
    echo json_encode(['error' => 'Invalid action']);
}
?>
