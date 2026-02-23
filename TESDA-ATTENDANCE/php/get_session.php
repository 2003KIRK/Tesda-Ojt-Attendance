<?php
require_once 'config.php';

header('Content-Type: application/json');

if (isset($_SESSION['user_id']) && isset($_SESSION['full_name'])) {
    echo json_encode([
        'logged_in' => true,
        'user_id' => $_SESSION['user_id'],
        'username' => $_SESSION['username'],
        'full_name' => $_SESSION['full_name']
    ]);
} else {
    echo json_encode(['logged_in' => false]);
}
?>