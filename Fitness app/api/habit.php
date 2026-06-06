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
    $stmt = $pdo->prepare('SELECT id, name, start_date as startDate, days FROM habits WHERE user_id = ? ORDER BY id DESC');
    $stmt->execute([$userId]);
    $habits = $stmt->fetchAll();
    
    // Decode JSON strings back to arrays
    foreach ($habits as &$habit) {
        $habit['days'] = json_decode($habit['days'], true);
    }
    
    echo json_encode($habits);
} elseif ($action === 'create') {
    $data = json_decode(file_get_contents('php://input'), true);
    $name = $data['name'] ?? '';
    $startDate = $data['startDate'] ?? date('Y-m-d');
    $days = json_encode(array_fill(0, 21, false));

    $stmt = $pdo->prepare('INSERT INTO habits (user_id, name, start_date, days) VALUES (?, ?, ?, ?)');
    if ($stmt->execute([$userId, $name, $startDate, $days])) {
        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
    } else {
        echo json_encode(['error' => 'Failed to create habit']);
    }
} elseif ($action === 'update_day') {
    $data = json_decode(file_get_contents('php://input'), true);
    $habitId = $data['id'];
    $dayIndex = (int)$data['dayIndex'];
    
    $stmt = $pdo->prepare('SELECT days FROM habits WHERE id = ? AND user_id = ?');
    $stmt->execute([$habitId, $userId]);
    $habit = $stmt->fetch();
    
    if ($habit) {
        $days = json_decode($habit['days'], true);
        $days[$dayIndex] = !$days[$dayIndex];
        
        $updateStmt = $pdo->prepare('UPDATE habits SET days = ? WHERE id = ?');
        $updateStmt->execute([json_encode($days), $habitId]);
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['error' => 'Habit not found']);
    }
} elseif ($action === 'delete') {
    $data = json_decode(file_get_contents('php://input'), true);
    $habitId = $data['id'];
    
    $stmt = $pdo->prepare('DELETE FROM habits WHERE id = ? AND user_id = ?');
    $stmt->execute([$habitId, $userId]);
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['error' => 'Invalid action']);
}
?>
