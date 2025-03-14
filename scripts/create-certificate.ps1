# 创建自签名证书脚本
# 运行方式：在 PowerShell 中以管理员身份运行

$publisherName = "Clarke Young"
$certificateName = "AhaKnowCertificate"
$pfxPath = "$PSScriptRoot\AhaKnow.pfx"
$password = ConvertTo-SecureString -String "ahaknow666" -Force -AsPlainText

# 创建自签名证书
Write-Host "正在创建自签名证书..."
$cert = New-SelfSignedCertificate -Subject "CN=$publisherName" -CertStoreLocation "Cert:\CurrentUser\My" -Type CodeSigningCert -KeyUsage DigitalSignature -FriendlyName $certificateName

# 导出证书到 PFX 文件
Write-Host "正在导出证书到 PFX 文件: $pfxPath"
Export-PfxCertificate -Cert "Cert:\CurrentUser\My\$($cert.Thumbprint)" -FilePath $pfxPath -Password $password

# 显示证书信息
Write-Host "证书创建成功！"
Write-Host "证书指纹: $($cert.Thumbprint)"
Write-Host "证书路径: $pfxPath"
Write-Host "证书密码: ahaknow666"

Write-Host ""
Write-Host "请在 package.json 中添加以下配置："
Write-Host """
\"build\": {
  \"win\": {
    \"certificateFile\": \"./scripts/AhaKnow.pfx\",
    \"certificatePassword\": \"ahaknow666\",
    \"signingHashAlgorithms\": [\"sha256\"]
  }
}
"""
