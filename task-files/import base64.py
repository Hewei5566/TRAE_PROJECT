import base64
from Cryptodome.Cipher import AES

key = b'ovDwDwioDpyB6jIW'          # 16字节密钥
ciphertext_b64 = "rSrIEYnLLGdc06bk9x6wMXCWUkOLo/Es+TMKUdcPxxo6LYaOOc+neeXHD7egfg3FHaT3uqg0a1gxgPRscFhTKScA3pNrUJg9s7X8wZMBv30="
ciphertext = base64.b64decode(ciphertext_b64)
iv = b'\x00' * 16                   # 全零 IV

# 尝试 ECB 模式（会因长度问题报错，但可试试）
try:
    cipher_ecb = AES.new(key, AES.MODE_ECB)
    plain_ecb = cipher_ecb.decrypt(ciphertext)
    # 去除 PKCS7 填充（如果失败则保留原样）
    try:
        plain_ecb = plain_ecb[:-plain_ecb[-1]]
    except:
        pass
    print("ECB 解密结果:", plain_ecb)
except Exception as e:
    print("ECB 失败:", e)

# 尝试 CBC 模式（需密文长度是16倍数，这里会报错）
try:
    cipher_cbc = AES.new(key, AES.MODE_CBC, iv)
    plain_cbc = cipher_cbc.decrypt(ciphertext)
    plain_cbc = plain_cbc[:-plain_cbc[-1]]
    print("CBC (IV=0) 解密结果:", plain_cbc)
except Exception as e:
    print("CBC 失败:", e)

# 尝试 CFB 模式（流模式，无填充要求）
try:
    cipher_cfb = AES.new(key, AES.MODE_CFB, iv, segment_size=128)
    plain_cfb = cipher_cfb.decrypt(ciphertext)
    print("CFB (IV=0) 解密结果:", plain_cfb)
except Exception as e:
    print("CFB 失败:", e)