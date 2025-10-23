<?php
session_start();

$servername = "localhost";
$username = "root";
$password = ""; 
$dbname = "user_management_db";

try {

    $conn = new PDO("mysql:host=$servername;dbname=$dbname", $username, $password);

    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

} catch(PDOException $e) {

    http_response_code(500);
    die(json_encode([
        'status' => 'error',
        'message' => 'Database Connection Failed: ' . $e->getMessage()
    ]));
}
?>