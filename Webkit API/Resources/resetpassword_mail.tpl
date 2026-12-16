<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Password</title>
	
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/kognise/water.css@latest/dist/light.min.css">
    <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/4.4.1/css/bootstrap.min.css" integrity="sha384-Vkoo8x4CGsO3+Hhxv8T/Q5PaXtkKtu6ug5TOeNV6gBiFeWPGFN9MuhOf23Q9Ifjh" crossorigin="anonymous">
     
    <!-- Custom Style -->
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font: 16px "Arial", sans-serif;
            color: white;
			width: 100% !important;
			height: 100% !important;
			margin: 0 auto !important;
        }

        form {
            padding: 40px;
        }

        label {
            display: block;
            text-align: center;
			font-size: 18px;
			font-family: Arial;
        }

        button {
            border-radius: 0;

        }
			
        h2 {
			text-align: left;
            color: #0d0c0c;
            font-size: 15px;
            font-weight: 500;
			font-family: Arial;
        }
		
		h3 {
			text-align: center;
            color: #333030	;
            font-size: 12px;
            font-weight: 400;
			font-family: Arial;
        }

        .btn-brand-primary {
			font-family: Arial;
            background-color: #00A82D;
            color: #fff !important;
			display: inline-block; 
			padding: 8px 8px; 
			font-size: 14px; 
			text-decoration: none; 
        }

        .btn-brand-primary:hover,
        .btn-brand-primary:active,
        .btn-brand-primary:focus {
            background-color: #00A82D !important;
        }

        .bg-brand-secondary {
            background-color: white;

        }

		.content-card {
		  max-width: 450px;
		  padding: 85px 0px 0px 0px;
		  height: 100%;
		  border-color: white;
		  border-radius: 0px;
		  border: none; }

		.content-padding {
		  padding: 0px 40px 0px 40px; }
		  
		.form-md {
            width: 100vw;
        }
		
        .form-center {
            text-align: center;
            margin: 0 auto;
            position: absolute;
            top: 40%;
            left: 50%;
            transform: translate(-50%, -50%);
        }
        .d-none {
            display: none;
        }
		
		.card {
		  border-radius: 0 !important;
		  box-shadow: 0px 5px 7px 3px rgba(82, 63, 105, 0.08);
		  border: 1px solid #DCDCDC; }
		  .card .card-header {
			border-bottom: 0;
			background-color: white; }
		  .card .card-title {
			margin-bottom: 0;
			color: black;
			font-weight: 300; }
		  .card .card-body {
			border: 0; }

		.center-form {
		  padding-top: 90px !important; 
		  padding-right: 0 auto !important;
		  padding-bottom: 90px !important;
		  padding-left: 0 auto !important;
		}
    </style>

    <style>
        @media (min-width: 500px) {	}

        @media (min-width: 768px) {
            .form-md {
                width: 50vw;
            }
        }

        @media (min-width: 992px) {
		.form-md {
                width: 35vw;
            }
		}

        @media (min-width: 1200px) {}

    </style>
</head>

<body class="center-form" style="background-color: #FFFFFF;">
	<main>
		<div class="form-center form-md" style="background-color: #FFFFFF;">
			<div class="card">
				<br></br>
 				<div class="card-body p-4 m-4 ">
					<div class="row content-padding">
						<div class="col-sm-12 user-input-wrp pt-4 mt-4">
							<h2 class="mb-1"><b>Hi {firstname} {lastname},</b></h2>
						</div>
						<br></br>
						<div class="col-sm-12 user-input-wrp pt-2 mt-2">
							<h2 class="mb-1" >Please click the reset button below to change your password.</h2>
						</div>
					</div>
					<br></br>
					<div class="row content-padding mt-3 ">
						<div class="col-sm-12 text-center center ">
							<a href='{verifylink}' target="_blank" class="btn-brand-primary">Confirm Reset Password</a>
						</div>
					</div>	
					<br></br>
					<div class="row m-1 p-1 pt-4 content-padding">
						<div class="col-sm-12 text-center center ">
							<hr class="mb-3" sstyle="color:#aeabab"></hr>
							<h3 class="mb-3" style="color:#aeabab">You received this email because we received a request to reset your password for your account. If you didn't request to reset your password, you can safely delete this email.</h3> 
						</div>
					</div>	
				</div>	
				<br></br>
			</div>	
		</div>
	</main>

    <script src="https://cdn.jsdelivr.net/npm/popper.js@1.16.0/dist/umd/popper.min.js" integrity="sha384-Q6E9RHvbIyZFJoft+2mJbHaEWldlvI9IOYy5n3zV9zzTtmI3UksdQRVvoxMfooAo" crossorigin="anonymous"></script>
    <script src="https://stackpath.bootstrapcdn.com/bootstrap/4.4.1/js/bootstrap.min.js" integrity="sha384-wfSDF2E50Y2D1uUdj0O3uMBJnjuUD4Ih7YwaYd1iqfktj0Uod8GCExl3Og8ifwB6" crossorigin="anonymous"></script>
	
</body>

</html>
