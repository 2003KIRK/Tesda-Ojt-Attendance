<?php
require_once 'config.php';

header('Content-Type: application/json');

// Check if user is logged in
if (!isset($_SESSION['user_id'])) {
    echo json_encode([
        'success' => false, 
        'message' => 'Not logged in',
        'session' => $_SESSION ?? 'No session'
    ]);
    exit;
}

$user_id = $_SESSION['user_id'];

// Get user details
$user_query = "SELECT full_name, username, email, advisor, position, school FROM users WHERE id = $user_id";
$user_result = mysqli_query($conn, $user_query);

if (!$user_result) {
    echo json_encode([
        'success' => false, 
        'message' => 'Database error: ' . mysqli_error($conn)
    ]);
    exit;
}

if (mysqli_num_rows($user_result) == 0) {
    echo json_encode([
        'success' => false, 
        'message' => 'User not found'
    ]);
    exit;
}

$user_data = mysqli_fetch_assoc($user_result);

// Get OJT summary data
$required_hours = 486; // Standard required hours

// Calculate completed hours from attendance (you'll implement this later)
$completed_query = "SELECT COUNT(*) as total FROM recent_records WHERE user_id = $user_id AND record_type = 'Attendance' AND status = 'Present'";
$completed_result = mysqli_query($conn, $completed_query);
$completed_row = mysqli_fetch_assoc($completed_result);
$completed_hours = $completed_row['total'] * 8; // Assume 8 hours per attendance
if ($completed_hours == 0) $completed_hours = 220; // Default for now

$remaining_hours = $required_hours - $completed_hours;

// Get quick actions
$quick_actions_query = "SELECT id, action_name, is_completed FROM quick_actions WHERE user_id = $user_id ORDER BY id LIMIT 2";
$quick_actions_result = mysqli_query($conn, $quick_actions_query);

$quick_actions = [];
if ($quick_actions_result && mysqli_num_rows($quick_actions_result) > 0) {
    while ($row = mysqli_fetch_assoc($quick_actions_result)) {
        $quick_actions[] = $row;
    }
} else {
    // Default quick actions if none exist
    $quick_actions = [
        ['id' => 1, 'action_name' => 'Required Hours', 'is_completed' => 0],
        ['id' => 2, 'action_name' => 'Required Hours', 'is_completed' => 1]
    ];
}

// Get recent records
$recent_records_query = "SELECT date, record_type, status FROM recent_records WHERE user_id = $user_id ORDER BY date DESC LIMIT 5";
$recent_records_result = mysqli_query($conn, $recent_records_query);

$recent_records = [];
if ($recent_records_result && mysqli_num_rows($recent_records_result) > 0) {
    while ($row = mysqli_fetch_assoc($recent_records_result)) {
        $recent_records[] = $row;
    }
} else {
    // Sample data if no records exist
    $recent_records = [
        ['date' => '02/05/26', 'record_type' => 'Attendance', 'status' => 'Present'],
        ['date' => '02/04/26', 'record_type' => 'Time Log', 'status' => '8 hrs'],
        ['date' => '02/03/26', 'record_type' => 'Activity', 'status' => 'Pending Approval']
    ];
}

// Return all data
echo json_encode([
    'success' => true,
    'user' => $user_data,
    'summary' => [
        'required' => $required_hours,
        'completed' => $completed_hours,
        'remaining' => $remaining_hours
    ],
    'quick_actions' => $quick_actions,
    'recent_records' => $recent_records
]);

mysqli_close($conn);
?>