<?php
header('Content-Type: application/json');

include 'db.php';

$response = ['status' => 'error', 'message' => 'An unknown error occurred.'];

try {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {

        $data = json_decode(file_get_contents('php://input'), true);

        $action = $data['action'] ?? '';

        if ($action === 'register' || $action === 'addUser') {
            $username = $data['username'];
            $firstname = $data['firstname'];
            $lastname = $data['lastname'];
            $password = $data['password'];
            $is_admin = isset($data['is_admin']) ? (bool)$data['is_admin'] : 0;

            if (empty($username) || empty($firstname) || empty($lastname) || empty($password)) {
                $response['message'] = 'All fields are required.';
            } elseif (strlen($password) < 8) {
                $response['message'] = 'Password must be at least 8 characters long.';
            } else {
                $stmt = $conn->prepare("SELECT id FROM users WHERE username = :username");
                $stmt->bindParam(':username', $username);
                $stmt->execute();

                if ($stmt->fetch()) {
                    $response['message'] = 'Username already exists.';
                } else {
                    $hashed_password = password_hash($password, PASSWORD_BCRYPT);
                    $sql = "INSERT INTO users (username, firstname, lastname, password, is_admin) VALUES (:username, :firstname, :lastname, :password, :is_admin)";
                    $stmt = $conn->prepare($sql);
                    $stmt->bindParam(':username', $username);
                    $stmt->bindParam(':firstname', $firstname);
                    $stmt->bindParam(':lastname', $lastname);
                    $stmt->bindParam(':password', $hashed_password);
                    $stmt->bindParam(':is_admin', $is_admin, PDO::PARAM_BOOL);

                    if ($stmt->execute()) {
                        $response = ['status' => 'success', 'message' => 'User registered successfully.'];
                    } else {
                         throw new Exception('Failed to execute database statement.');
                    }
                }
            }
        } elseif ($action === 'login') {

            $username = $data['username'];
            $password = $data['password'];

            $stmt = $conn->prepare("SELECT * FROM users WHERE username = :username");
            $stmt->bindParam(':username', $username);
            $stmt->execute();
            $user = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($user && password_verify($password, $user['password'])) {
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['username'] = $user['username'];
                $_SESSION['is_admin'] = (bool)$user['is_admin'];
                $response = ['status' => 'success', 'message' => 'Login successful.'];
            } else {
                $response['message'] = 'Invalid username or password.';
            }
        } else {
            $response['message'] = 'No valid action specified.';
        }

    } elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $action = $_GET['action'] ?? '';
        if ($action === 'getAllUsers' && isset($_SESSION['is_admin']) && $_SESSION['is_admin']) {
            $stmt = $conn->query("SELECT id, username, firstname, lastname, is_admin, date_added FROM users");
            $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
            $response = ['status' => 'success', 'users' => $users];
        } else {
             $response['message'] = 'Not authorized or no action specified.';
        }
    }

} catch (PDOException $e) {
    $response['message'] = 'Database Error: ' . $e->getMessage();


} catch (Exception $e) {

    $response['message'] = 'General Error: ' . $e->getMessage();
}

echo json_encode($response);