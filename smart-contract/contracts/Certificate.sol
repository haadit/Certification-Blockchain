// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract CertificateRegistry {
    struct Certificate {
        string studentName;
        string course;
        string institution;
        string ipfsHash;
        uint256 issueDate;
        bool isValid;
        address issuer;
    }

    mapping(bytes32 => Certificate) public certificates;
    mapping(address => bool) public authorizedIssuers;
    address public owner;

    event CertificateIssued(bytes32 indexed certId, string studentName, string institution);
    event CertificateRevoked(bytes32 indexed certId);
    event IssuerAuthorized(address indexed issuer);
    event IssuerDeauthorized(address indexed issuer);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    modifier onlyAuthorizedIssuer() {
        require(authorizedIssuers[msg.sender] || msg.sender == owner, "Not an authorized issuer");
        _;
    }

    constructor() {
        owner = msg.sender;
        authorizedIssuers[msg.sender] = true;
    }

    function authorizeIssuer(address _issuer) public onlyOwner {
        authorizedIssuers[_issuer] = true;
        emit IssuerAuthorized(_issuer);
    }

    function deauthorizeIssuer(address _issuer) public onlyOwner {
        authorizedIssuers[_issuer] = false;
        emit IssuerDeauthorized(_issuer);
    }

    function issueCertificate(
        string memory _studentName,
        string memory _course,
        string memory _institution,
        string memory _ipfsHash
    ) public onlyAuthorizedIssuer returns (bytes32) {
        bytes32 certId = keccak256(abi.encodePacked(_studentName, _course, _institution, block.timestamp, msg.sender));
        
        require(certificates[certId].issueDate == 0, "Certificate already exists");
        
        certificates[certId] = Certificate({
            studentName: _studentName,
            course: _course,
            institution: _institution,
            ipfsHash: _ipfsHash,
            issueDate: block.timestamp,
            isValid: true,
            issuer: msg.sender
        });
        
        emit CertificateIssued(certId, _studentName, _institution);
        return certId;
    }

    function revokeCertificate(bytes32 _certId) public onlyAuthorizedIssuer {
        require(certificates[_certId].issueDate != 0, "Certificate does not exist");
        require(certificates[_certId].isValid, "Certificate already revoked");
        require(
            certificates[_certId].issuer == msg.sender || msg.sender == owner,
            "Only the original issuer or owner can revoke"
        );
        
        certificates[_certId].isValid = false;
        emit CertificateRevoked(_certId);
    }

    function verifyCertificate(bytes32 _certId) public view returns (Certificate memory) {
        require(certificates[_certId].issueDate != 0, "Certificate does not exist");
        return certificates[_certId];
    }

    function getCertificateStatus(bytes32 _certId) public view returns (bool) {
        return certificates[_certId].issueDate != 0 && certificates[_certId].isValid;
    }

    function getIssuerCertificates(address _issuer) public view returns (bytes32[] memory) {
        // This is a simplified version - in production, you'd want to maintain a mapping
        // of issuer to certificate IDs for better gas efficiency
        return new bytes32[](0);
    }
}
