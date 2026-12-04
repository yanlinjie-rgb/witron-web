# -*- coding: utf-8 -*-
"""
从 WITRON_产品图册.html 生成站点数据文件 assets/data.js
- 解析 6 条产品线 / 22 个分类 / 92 个型号
- 列名与分类名做 韩 / 英 双语映射
"""
import json, re
from bs4 import BeautifulSoup

SRC = r'C:/Users/60377/WorkBuddy/2026-08-16-10-40-34/WITRON_产品图册.html'
OUT = r'C:/Users/60377/WorkBuddy/2026-11-25-13-06-37/witron-web/assets/data.js'

# ---------------- 列名 中 → [한국어, English] ----------------
HEADS = {
 'ADC':['ADC','ADC'], 'BAT':['BAT','BAT'], 'CHRG':['CHRG','CHRG'], 'EEPROM':['EEPROM','EEPROM'],
 'FLASH':['FLASH','FLASH'], 'GPIO':['GPIO','GPIO'], 'I2C':['I2C','I2C'], 'PROG':['PROG','PROG'],
 'PSRR':['PSRR','PSRR'], 'SPI':['SPI','SPI'], 'SRAM':['SRAM','SRAM'], 'UART':['UART','UART'],
 'CMRR / PSRR':['CMRR / PSRR','CMRR / PSRR'], 'INL / DNL':['INL / DNL','INL / DNL'],
 '产品型号':['제품 번호','Part number'],
 '产品类型':['제품 유형','Product type'],
 '类型':['유형','Type'],
 '描述':['설명','Description'],
 '内核':['코어','Core'],
 '主频':['최대 주파수','Max clock'],
 '接口':['인터페이스','Interface'],
 '接口 协议':['인터페이스 프로토콜','Interface protocol'],
 '串口 数量':['시리얼 포트 수','Serial ports'],
 '串口数':['시리얼 포트 수','Serial ports'],
 '驱动 类型':['드라이버 유형','Driver type'],
 '驱动类型':['드라이버 유형','Driver type'],
 '最大速率 Mbps':['최대 속도 (Mbps)','Max rate (Mbps)'],
 'IO电压 V':['IO 전압 (V)','IO voltage (V)'],
 'IO电压 （MCU电压/V）':['IO 전압 (MCU 전압/V)','IO voltage (MCU/V)'],
 '时钟':['클록','Clock'],
 '内置时钟':['내장 클록','Internal clock'],
 '电源电压 V':['전원 전압 (V)','Supply voltage (V)'],
 '电源电压V':['전원 전압 (V)','Supply voltage (V)'],
 '电源电压（V）':['전원 전압 (V)','Supply voltage (V)'],
 '工作电流':['동작 전류','Operating current'],
 '工作电流 mA':['동작 전류 (mA)','Operating current (mA)'],
 '工作电流(mA)':['동작 전류 (mA)','Operating current (mA)'],
 '工作温度':['동작 온도','Operating temperature'],
 '工作温度 ℃':['동작 온도 (°C)','Operating temperature (°C)'],
 '工作温度℃':['동작 온도 (°C)','Operating temperature (°C)'],
 '工作环境温度 ℃':['동작 환경 온도 (°C)','Ambient operating temperature (°C)'],
 '芯片封装':['칩 패키지','Package'],
 '封装':['패키지','Package'],
 '封装形式':['패키지 형태','Package type'],
 '封装尺寸':['패키지 크기','Package size'],
 '芯片类型':['칩 유형','Chip type'],
 'LDO类型':['LDO 유형','LDO type'],
 '芯片供电（V）':['칩 공급 전압 (V)','Chip supply (V)'],
 '支持协议':['지원 프로토콜','Supported protocols'],
 '最高波特率 Kbps':['최대 보레이트 (kbps)','Max baud rate (kbps)'],
 '最高波特率(Mbps)':['최대 보레이트 (Mbps)','Max baud rate (Mbps)'],
 '关断电流':['셧다운 전류','Shutdown current'],
 '关断电流 μA':['셧다운 전류 (µA)','Shutdown current (µA)'],
 '关断电流(TYP) （μA）':['셧다운 전류 (TYP, µA)','Shutdown current (typ, µA)'],
 'HBM静电 kV':['HBM ESD (kV)','HBM ESD (kV)'],
 'HBM（kV）':['HBM (kV)','HBM (kV)'],
 '发送通道':['송신 채널','TX channels'],
 '接收通道':['수신 채널','RX channels'],
 '最大工作速率 （Kbps）':['최대 동작 속도 (kbps)','Max data rate (kbps)'],
 '节点':['노드 수','Nodes'],
 '共模范围（V）':['공통 모드 범위 (V)','Common-mode range (V)'],
 '总线耐压（V）':['버스 내압 (V)','Bus withstand voltage (V)'],
 '兼容协议':['호환 프로토콜','Compatible protocols'],
 '工作电压范围':['동작 전압 범위','Operating voltage range'],
 '工作电压范围 (V)':['동작 전압 범위 (V)','Operating voltage range (V)'],
 '工作电压范围 （V）':['동작 전압 범위 (V)','Operating voltage range (V)'],
 '工作电压':['동작 전압','Operating voltage'],
 '休眠电流':['슬립 전류','Sleep current'],
 '传输速度':['전송 속도','Transfer rate'],
 '预警功能':['경보 기능','Alert function'],
 '速率':['속도','Rate'],
 '硬件缓存':['하드웨어 버퍼','Hardware buffer'],
 'TX/RX缓存':['TX/RX 버퍼','TX/RX buffer'],
 '集成模块':['통합 모듈','Integrated blocks'],
 '主机接口':['호스트 인터페이스','Host interface'],
 '唤醒模式':['웨이크 모드','Wake mode'],
 '通信模式':['통신 모드','Communication mode'],
 '读/写协议标准':['읽기/쓰기 프로토콜','Read/write protocol'],
 '通讯接口':['통신 인터페이스','Communication interface'],
 '数据接口':['데이터 인터페이스','Data interface'],
 '支持接口':['지원 인터페이스','Supported interfaces'],
 '供电电压':['공급 전압','Supply voltage'],
 '供电电压 V':['공급 전압 (V)','Supply voltage (V)'],
 '供电范围 V':['공급 범위 (V)','Supply range (V)'],
 '待机功耗':['대기 전력','Standby power'],
 '读卡功耗':['읽기 소비 전력','Read power'],
 '刷卡距离':['인식 거리','Read distance'],
 '频率范围 MHz':['주파수 범위 (MHz)','Frequency range (MHz)'],
 '调制方式':['변조 방식','Modulation'],
 '数据率 kbps':['데이터 레이트 (kbps)','Data rate (kbps)'],
 '数据速率 kbps':['데이터 레이트 (kbps)','Data rate (kbps)'],
 '可用IO':['사용 가능 IO','Available IO'],
 '功率范围 dBm':['출력 범위 (dBm)','Power range (dBm)'],
 '接收电流 mA':['수신 전류 (mA)','RX current (mA)'],
 '接收灵敏度 dBm':['수신 감도 (dBm)','RX sensitivity (dBm)'],
 '载波频率范围 KHz':['캐리어 주파수 범위 (kHz)','Carrier frequency range (kHz)'],
 '接收灵敏度 MAX':['최대 수신 감도','Max RX sensitivity'],
 '接收唤醒':['수신 웨이크업','Receive wake-up'],
 '曼彻斯特编码':['맨체스터 인코딩','Manchester encoding'],
 '通道数量':['채널 수','Channels'],
 '通道数':['채널 수','Channels'],
 '工作输入电压 V':['입력 동작 전압 (V)','Operating input voltage (V)'],
 '输出电压范围 V':['출력 전압 범위 (V)','Output voltage range (V)'],
 '单通道额定电流 A':['채널당 정격 전류 (A)','Rated current per channel (A)'],
 '并联总电流 A':['병렬 총 전류 (A)','Total parallel current (A)'],
 '线性调整率':['선형 조정률','Line regulation'],
 '负载调整率':['부하 조정률','Load regulation'],
 '输入电压范围V':['입력 전압 범위 (V)','Input voltage range (V)'],
 '输出电压':['출력 전압','Output voltage'],
 '输出电流':['출력 전류','Output current'],
 '压差压降':['드롭아웃 전압','Dropout voltage'],
 '输出噪声':['출력 잡음','Output noise'],
 '分辨率':['분해능','Resolution'],
 '采样率':['샘플링 레이트','Sample rate'],
 '转换率':['변환율','Conversion rate'],
 '采样率 / 转换率':['샘플링 레이트 / 변환율','Sample rate / conversion rate'],
 '关键性能':['주요 성능','Key performance'],
 '功耗':['소비 전력','Power consumption'],
 '输入频率':['입력 주파수','Input frequency'],
 '输出频率':['출력 주파수','Output frequency'],
 '输出通道':['출력 채널','Output channels'],
 '输出电平':['출력 레벨','Output level'],
 '输出电平（Vrms）':['출력 레벨 (Vrms)','Output level (Vrms)'],
 '抖动 / 相噪':['지터 / 위상 잡음','Jitter / phase noise'],
 '分辨率/位宽':['분해능 / 비트 폭','Resolution / bit width'],
 '系统时钟/采样率':['시스템 클록 / 샘플링 레이트','System clock / sample rate'],
 '输入电源 电压(Vcc)':['입력 전원 전압 (Vcc)','Input supply (Vcc)'],
 'BAT 引脚电流':['BAT 핀 전류','BAT pin current'],
 'BAT短路 持续时间':['BAT 단락 지속 시간','BAT short duration'],
 'PROG 引脚电流':['PROG 핀 전류','PROG pin current'],
 '失调电压':['오프셋 전압','Offset voltage'],
 '失调漂移':['오프셋 드리프트','Offset drift'],
 '增益带宽积':['이득 대역폭','Gain bandwidth'],
 '压摆率':['슬루 레이트','Slew rate'],
 '基准电压':['기준 전압','Reference voltage'],
 '驱动电流':['구동 전류','Drive current'],
 '导通电阻':['온 저항','On-resistance'],
 '开关频率':['스위칭 주파수','Switching frequency'],
 '运放失调 / CMRR':['OPAMP 오프셋 / CMRR','Op-amp offset / CMRR'],
 '档位':['탭 수','Taps'],
 '总阻值':['총 저항값','Total resistance'],
 '温漂 TCR':['온도 계수 TCR','Tempco TCR'],
 '游标电阻 RW':['와이퍼 저항 RW','Wiper resistance RW'],
 '游标电流':['와이퍼 전류','Wiper current'],
 '待机电流':['대기 전류','Standby current'],
 '范围 / 分辨率':['범위 / 분해능','Range / resolution'],
 '输出方式':['출력 방식','Output mode'],
 '精度 INL / 噪声':['정밀도 INL / 잡음','Accuracy INL / noise'],
 '电源电流':['전원 전류','Supply current'],
 '电源电流 IDD':['전원 전류 IDD','Supply current IDD'],
 '栅驱动 ΔVGATE':['게이트 드라이브 ΔVGATE','Gate drive ΔVGATE'],
 '源漏压降 ΔVSD':['소스-드레인 전압 강하 ΔVSD','Source-drain drop ΔVSD'],
 '下拉峰值电流':['풀다운 피크 전류','Pull-down peak current'],
 '关断时间 tOFF':['턴오프 시간 tOFF','Turn-off time tOFF'],
 '采样频率 (kHz)':['샘플링 주파수 (kHz)','Sample frequency (kHz)'],
 '采样率 (kHz)':['샘플링 레이트 (kHz)','Sample rate (kHz)'],
 '动态范围 (dB)':['다이내믹 레인지 (dB)','Dynamic range (dB)'],
 '总谐波失真 [THD]+N(dB)':['THD+N (dB)','THD+N (dB)'],
 '总谐波失真 [THD]+N（dB）':['THD+N (dB)','THD+N (dB)'],
 '声道 (输入/输出)':['채널 (입/출력)','Channels (in/out)'],
 '声道 （输入）':['채널 (입력)','Channels (input)'],
 '其他音频格式 描述':['기타 오디오 포맷','Other audio formats'],
 '数字电源 (V)':['디지털 전원 (V)','Digital supply (V)'],
 '逻辑电源 (V)':['로직 전원 (V)','Logic supply (V)'],
 '模拟电源（V）':['아날로그 전원 (V)','Analog supply (V)'],
 '输出功率':['출력 파워','Output power'],
 '分辨率（位）':['분해능 (bit)','Resolution (bit)'],
 'H桥数量':['H브리지 수','H-bridge count'],
 '输出持续电流 （Max.） (mA)':['연속 출력 전류 (Max, mA)','Continuous output current (max, mA)'],
 '峰值电流 （Max.） (mA)':['피크 전류 (Max, mA)','Peak current (max, mA)'],
}

LINES = {
 'L1': ['통신 인터페이스', 'Communication Interface', 'INTERFACE',
        'USB 브리지, 레벨 변환, 차동 버스, 이더넷까지 — 시스템과 시스템을 잇는 인터페이스 IC.',
        'USB bridges, level translation, differential buses and Ethernet — the ICs that connect systems.',
        'M3 12h18 M7 8l-4 4 4 4 M17 8l4 4-4 4'],
 'L2': ['RFID · 무선 연결', 'RFID & Wireless', 'RF & WIRELESS',
        'NFC 리더, Sub-GHz 트랜시버, 저주파 웨이크업 리시버.',
        'NFC readers, sub-GHz transceivers and LF wake-up receivers.',
        'M5 12a7 7 0 0 1 14 0 M8.5 12a3.5 3.5 0 0 1 7 0 M12 12h.01'],
 'L3': ['전력 관리 · 신호 체인', 'Power & Signal Chain', 'POWER & SIGNAL',
        'DC-DC 모듈, LDO, 데이터 컨버터, 클록 생성, 배터리 충전 관리.',
        'DC-DC modules, LDOs, data converters, clock generation and battery charging.',
        'M13 2 4 14h7l-1 8 9-12h-7z'],
 'L4': ['오디오 신호 처리', 'Audio Signal Processing', 'AUDIO',
        '디지털 오디오 ADC/DAC, USB 오디오 인터페이스, 클래스-D 파워 앰프.',
        'Digital audio ADC/DAC, USB audio interfaces and class-D power amplifiers.',
        'M11 5 6 9H3v6h3l5 4z M15.5 8.5a5 5 0 0 1 0 7 M18.5 5.5a9 9 0 0 1 0 13'],
 'L5': ['임베디드 프로세서', 'Embedded Processor', 'EMBEDDED',
        '32비트 코어 기반 임베디드 MCU — 산업 제어와 계측의 두뇌.',
        '32-bit embedded MCUs — the brain of industrial control and instrumentation.',
        'M7 7h10v10H7z M4 10h3 M4 14h3 M17 10h3 M17 14h3 M10 4v3 M14 4v3 M10 17v3 M14 17v3'],
 'L6': ['드라이버 · 액추에이터', 'Driver & Actuator', 'DRIVER',
        '디스플레이·모터 드라이버와 범용 드라이버 소자.',
        'Display and motor drivers plus general-purpose driver devices.',
        'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3'],
}

# cid: [line, sub, ko, en, desc_ko, desc_en, extra_sheet_labels]
CATS = {
 'c188': ['L1','USB-UART','USB-시리얼 브리지','USB-to-Serial Bridge',
          'RS232/422/485/TTL 프로토콜을 USB로 변환하는 브리지. 산업 제어와 소비자 가전의 시리얼 통신에 적합합니다.',
          'Bridges RS232/422/485/TTL to USB — suited to serial communication in industrial control and consumer electronics.', None],
 'c190': ['L1','LEVEL-SHIFT','비동기 시리얼 레벨 변환','Async Serial Level Translation',
          '고성능 시리얼 레벨 변환 솔루션. 산업 제어·소비자 가전·통신 장비에 대응합니다.',
          'High-performance serial level translation for industrial, consumer and telecom equipment.', None],
 'c189': ['L1','RS-485','차동 버스 트랜시버','Differential Bus Transceiver',
          'RS-485/RS-422 차동 버스 트랜시버. 높은 ESD 내성과 넓은 공통 모드 범위를 제공합니다.',
          'RS-485/RS-422 differential bus transceivers with high ESD immunity and wide common-mode range.', None],
 'c191': ['L1','USB-HUB','USB 허브 컨트롤','USB Hub Control',
          'USB 허브 및 다중 시리얼 제어 솔루션. 내장 클록으로 외부 부품을 줄입니다.',
          'USB hub and multi-serial control with an internal clock, reducing external components.', None],
 'c192': ['L1','BUS-EXT','버스 확장 및 리피터','Bus Extender & Repeater',
          '전송 거리를 늘리는 버스 확장·중계 IC. 슬립 및 셧다운 모드로 대기 전력을 낮춥니다.',
          'Bus extender and repeater ICs that stretch transmission distance, with sleep and shutdown modes.', None],
 'c282': ['L1','ETHERNET','이더넷 컨트롤러','Ethernet Controller',
          '하드웨어 버퍼를 내장한 이더넷 컨트롤러. 호스트 부하를 줄이고 저전력 웨이크를 지원합니다.',
          'Ethernet controller with hardware buffers, easing host load and supporting low-power wake.', None],
 'c183': ['L2','NFC','고주파 NFC 리더','HF NFC Reader',
          '13.56MHz NFC 리더 IC. 산업용·소비자용 인증과 결제 단말에 적합합니다.',
          '13.56MHz NFC reader ICs for industrial and consumer authentication and payment terminals.', None],
 'c182': ['L2','SUB-GHZ','저주파 무선 트랜시버','Sub-GHz Transceiver',
          'Sub-1GHz 무선 트랜시버. 장거리·저전력 통신과 배터리 구동 센서 노드에 적합합니다.',
          'Sub-1GHz wireless transceivers for long-range, low-power links and battery-powered sensor nodes.', None],
 'c184': ['L2','LF-WAKE','저주파 웨이크업 리시버','LF Wake-up Receiver',
          '125kHz 대역 웨이크업 리시버. 대기 전류를 최소화하면서 원격 기동을 구현합니다.',
          '125kHz wake-up receivers that enable remote activation with minimal standby current.', None],
 'c286': ['L3','DC-DC','DC-DC 전원 모듈','DC-DC Power Module',
          '다채널 DC-DC 전원 모듈. 병렬 운전으로 출력 전류를 확장할 수 있습니다.',
          'Multi-channel DC-DC power modules with parallel operation for higher output current.', None],
 'c289': ['L3','LDO','리니어 레귤레이터','Linear Regulator',
          '저잡음·고 PSRR LDO. RF와 오디오 아날로그 전원에 적합합니다.',
          'Low-noise, high-PSRR LDOs for RF and audio analog rails.', None],
 'c296': ['L3','ADC-DAC','데이터 컨버터','Data Converter',
          '고해상도 ADC/DAC. 계측과 산업 자동화의 정밀 신호 경로를 구성합니다.',
          'High-resolution ADC/DACs for precision signal paths in instrumentation and industrial automation.', None],
 'c292': ['L3','CLOCK','클록 생성 및 동기화','Clock Generation & Sync',
          '저지터 클록 생성기와 분배기. 고속 인터페이스의 타이밍 기준을 제공합니다.',
          'Low-jitter clock generators and distributors providing the timing reference for high-speed interfaces.', None],
 'c298': ['L3','SIGNAL-GEN','신호원 및 파형 합성','Signal Source & Waveform Synthesis',
          'DDS 기반 신호원과 파형 합성 IC. 계측·통신 테스트 장비에 사용됩니다.',
          'DDS-based signal sources and waveform synthesis ICs for instrumentation and test equipment.', None],
 'c193': ['L3','CHARGER','배터리 충전 관리','Battery Charger Management',
          '리튬 계열 배터리 충전 관리 IC. 충전 상태 표시와 단락 보호를 내장합니다.',
          'Li-ion battery charger ICs with charge-status indication and short-circuit protection.', None],
 'c300': ['L3','ANALOG','범용 아날로그 소자','General Analog Devices',
          '연산증폭기, 전압 기준, 디지털 포텐셔미터, ADC, 게이트 드라이버를 한 제품군으로 묶었습니다.',
          'Op-amps, voltage references, digital potentiometers, ADCs and gate drivers in one family.',
          [['연산증폭기','Operational Amplifier'], ['전압 기준 · 부하 스위치','Voltage Reference & Load Switch'],
           ['디지털 포텐셔미터','Digital Potentiometer'], ['ADC','ADC'], ['게이트 드라이버','Gate Driver']]],
 'c185': ['L4','AUDIO-ADC','디지털 오디오 ADC/DAC','Digital Audio ADC & DAC',
          '고해상도 오디오 ADC/DAC. 13종의 모델로 96kHz~192kHz 대역을 커버합니다.',
          'High-resolution audio ADC/DACs covering 96kHz to 192kHz across thirteen models.', None],
 'c186': ['L4','USB-AUDIO','USB 오디오 인터페이스','USB Audio Interface',
          'USB 오디오 입출력 인터페이스. 별도 드라이버 없이 동작합니다.',
          'USB audio input/output interfaces that work without a dedicated driver.', None],
 'c187': ['L4','AMP','오디오 파워 앰프','Audio Power Amplifier',
          '클래스-D 오디오 파워 앰프. 소형 패키지에서 높은 출력 효율을 제공합니다.',
          'Class-D audio power amplifiers delivering high output efficiency in compact packages.', None],
 'c194': ['L5','MCU','32비트 임베디드 MCU','32-bit Embedded MCU',
          'ARM Cortex-M 코어 기반 32비트 MCU. 풍부한 주변장치를 통합했습니다.',
          'ARM Cortex-M based 32-bit MCUs with a rich peripheral set.', None],
 'c195': ['L6','DISPLAY-MOTOR','디스플레이 · 모터 드라이버','Display & Motor Driver',
          'H브리지 모터 드라이버와 디스플레이 구동 IC. 연속·피크 전류 사양을 함께 제공합니다.',
          'H-bridge motor drivers and display driver ICs with continuous and peak current ratings.', None],
 'c196': ['L6','GP-DRIVER','범용 드라이버','General Purpose Driver',
          '범용 드라이버 소자. 간단한 구성으로 다양한 부하를 구동합니다.',
          'General-purpose driver devices for switching a wide range of loads with a simple circuit.', None],
}

# ---------------- 解析 ----------------
html = open(SRC, encoding='utf-8').read()
soup = BeautifulSoup(html, 'html.parser')

cards = []
for sec in soup.select('section.line'):
    for card in sec.select('article.card'):
        sheets = []
        for tb in card.select('table'):
            heads = [th.get_text(strip=True) for th in tb.select('thead th')]
            rows = [[td.get_text(strip=True) for td in tr.select('td')] for tr in tb.select('tbody tr')]
            rows = [r for r in rows if any(x.strip() for x in r)]
            if rows:
                sheets.append({'heads': heads, 'rows': rows})
        if sheets:
            h4 = card.select_one('h4')
            dsc = card.select_one('.desc')
            cards.append({'cid': card.get('id'),
                          'name': h4.get_text(strip=True) if h4 else '',
                          'desc': dsc.get_text(strip=True) if dsc else '',
                          'sheets': sheets})

cats_out, prods_out, missing = [], [], set()
for c in cards:
    cid = c['cid']
    if cid not in CATS:
        raise SystemExit('未配置分类: ' + cid)
    line, sub, ko, en, dko, den, labels = CATS[cid]
    # 中文名与描述直接取图册原文
    zh_name = c['name']
    zh_desc = c['desc']
    sheets_out = []
    for gi, sh in enumerate(c['sheets']):
        # 校验列名都有翻译
        for h in sh['heads']:
            if h not in HEADS:
                missing.add(h)
        label = labels[gi] if labels and gi < len(labels) else ''
        sheets_out.append({'h': sh['heads'], 'lb': label})
        for row in sh['rows']:
            pn = row[0].strip()
            # 封装列：列名含「封装」，取第一个封装代号（部分行写着多个可选封装）
            pkg_raw = ''
            for i, h in enumerate(sh['heads']):
                if '封装' in h and i < len(row):
                    pkg_raw = row[i].strip()
                    break
            pkg = ''
            if pkg_raw:
                first = re.split(r'[\s/、,，]+', pkg_raw)[0].strip()
                # 排除占位符与误填的中文文案
                if first and not re.fullmatch(r'[-—–~/()]+', first) and not re.search(r'[\u4e00-\u9fff]', first):
                    pkg = first
            prods_out.append({'pn': pn, 'cat': cid, 'g': gi, 'v': row, 'pkg': pkg})
    cats_out.append({'id': cid, 'line': line, 'sub': sub, 'ko': ko, 'en': en,
                     'zh': zh_name, 'dko': dko, 'den': den, 'dzh': zh_desc,
                     'icon': LINES[line][5], 'sheets': sheets_out})

if missing:
    raise SystemExit('缺翻译: ' + ', '.join(sorted(missing)))

# ---------------- 规格值 中 → [한국어, English] ----------------
VALUES = {
 '0.5 mA（典型） ≤1.25 mA': ['0.5 mA (표준) ≤1.25 mA', '0.5 mA (typ.) ≤1.25 mA'],
 '0.5~1.8V 跟随VDDQ/2': ['0.5~1.8V, VDDQ/2 추종', '0.5–1.8V, tracks VDDQ/2'],
 '0.6 MHz（典型）': ['0.6 MHz (표준)', '0.6 MHz (typ.)'],
 '0°~360°；14bit；可自定义零位': ['0°~360°, 14비트, 제로점 설정 가능', '0°–360°, 14-bit, configurable zero'],
 '100 档': ['100탭', '100 taps'],
 '1路': ['1채널', '1 channel'],
 '1路差分': ['1채널 차동', '1 differential channel'],
 '2 MHz（典型） 1.85~2.3 MHz': ['2 MHz (표준), 1.85~2.3 MHz', '2 MHz (typ.), 1.85–2.3 MHz'],
 '25 mV（典型） 10~55 mV': ['25 mV (표준), 10~55 mV', '25 mV (typ.), 10–55 mV'],
 '2路': ['2채널', '2 channels'],
 '2路 A/B': ['2채널 A/B', '2 channels A/B'],
 '2路差分': ['2채널 차동', '2 differential channels'],
 '300 ns（典型） ≤500 ns': ['300 ns (표준) ≤500 ns', '300 ns (typ.) ≤500 ns'],
 '32位频率累加': ['32비트 주파수 누산', '32-bit frequency accumulator'],
 '4路': ['4채널', '4 channels'],
 '8051内核': ['8051 코어', '8051 core'],
 '8个': ['8개', '8'],
 '8路': ['8채널', '8 channels'],
 'DDR终端 ±2A': ['DDR 터미네이션 ±2A', 'DDR termination ±2A'],
 'DDS合成器': ['DDS 합성기', 'DDS synthesizer'],
 'DNL ±3LSB(5.5V) 串扰 96dB 轨到轨输出': ['DNL ±3LSB(5.5V), 크로스토크 96dB, 레일-투-레일 출력', 'DNL ±3LSB (5.5V), crosstalk 96 dB, rail-to-rail output'],
 'LCD驱动器': ['LCD 드라이버', 'LCD driver'],
 'LVDS并行 SPI配置': ['LVDS 병렬, SPI 설정', 'LVDS parallel, SPI config'],
 'SPI兼容串行 SDIO×4': ['SPI 호환 시리얼, SDIO×4', 'SPI-compatible serial, SDIO×4'],
 'SPI（模式0/3） 最高 80MHz': ['SPI (모드 0/3), 최대 80MHz', 'SPI (mode 0/3), up to 80 MHz'],
 '±300 ppm/℃（典型） ≤±500 ppm/℃': ['±300 ppm/°C (표준) ≤±500 ppm/°C', '±300 ppm/°C (typ.) ≤±500 ppm/°C'],
 '三线串行 SPI兼容': ['3선 시리얼, SPI 호환', '3-wire serial, SPI-compatible'],
 '串行I/O 13位并行': ['시리얼 I/O, 13비트 병렬', 'Serial I/O, 13-bit parallel'],
 '低噪声 2A': ['저잡음 2A', 'Low noise 2 A'],
 '低噪声 800mA': ['저잡음 800mA', 'Low noise 800 mA'],
 '全/半双工': ['전/반이중', 'Full/half duplex'],
 '内置': ['내장', 'Internal'],
 '内置 外挂': ['내장 / 외장', 'Internal / external'],
 '功放': ['파워 앰프', 'Power amplifier'],
 '单通道': ['단일 채널', 'Single channel'],
 '单音 850mW 睡眠 85mW': ['단음 850mW, 슬립 85mW', 'Single tone 850 mW, sleep 85 mW'],
 '单音 ≤750mW': ['단음 ≤750mW', 'Single tone ≤750 mW'],
 '即将推出···': ['출시 예정', 'Coming soon'],
 '双路全桥驱动器': ['듀얼 풀브리지 드라이버', 'Dual full-bridge driver'],
 '双通道': ['2채널', 'Dual channel'],
 '双通道DAC': ['2채널 DAC', 'Dual-channel DAC'],
 '双通道降压型': ['2채널 강압형', 'Dual-channel step-down'],
 '四通道DDS': ['4채널 DDS', 'Quad-channel DDS'],
 '四通道降压型': ['4채널 강압형', 'Quad-channel step-down'],
 '大电流 3A': ['대전류 3A', 'High current 3 A'],
 '宽带SFDR -52dBc@10MHz 窄带SFDR -84dBc@50.1MHz': ['광대역 SFDR -52dBc@10MHz, 협대역 SFDR -84dBc@50.1MHz', 'Wideband SFDR −52 dBc @10 MHz, narrowband SFDR −84 dBc @50.1 MHz'],
 '宽带射频PLL': ['광대역 RF PLL', 'Wideband RF PLL'],
 '差分射频输出': ['차동 RF 출력', 'Differential RF output'],
 '抖动≤0.77ps rms': ['지터 ≤0.77ps rms', 'Jitter ≤0.77 ps rms'],
 '抖动≤300fs rms': ['지터 ≤300fs rms', 'Jitter ≤300 fs rms'],
 '掉电模式 UDP 网络唤醒': ['파워다운 모드, UDP 네트워크 웨이크', 'Power-down mode, UDP network wake'],
 '摄像机用镜头聚焦、变倍，自动光圈驱动， 256细分步进': ['카메라 렌즈 포커스·줌, 자동 조리개 구동, 256 마이크로스텝', 'Camera lens focus/zoom, auto-iris drive, 256 micro-steps'],
 '数字角度 + 模拟 PWM': ['디지털 각도 + 아날로그 PWM', 'Digital angle + analog PWM'],
 '数字音频发射器': ['디지털 오디오 송신기', 'Digital audio transmitter'],
 '数字音频接收+DAC': ['디지털 오디오 수신 + DAC', 'Digital audio receiver + DAC'],
 '数字音频接收器': ['디지털 오디오 수신기', 'Digital audio receiver'],
 '时钟发生器': ['클록 생성기', 'Clock generator'],
 '正反转马达驱动': ['정·역회전 모터 드라이버', 'Forward/reverse motor driver'],
 '正常 800μA 关断 1μA': ['동작 800µA, 셧다운 1µA', 'Active 800 µA, shutdown 1 µA'],
 '流水线ADC': ['파이프라인 ADC', 'Pipelined ADC'],
 '液晶显示器驱动器': ['LCD 드라이버', 'LCD driver'],
 '用于摄像机和安防摄像机的镜头驱动（含光圈控制功能），256细分步进': ['카메라·보안 카메라용 렌즈 드라이버 (조리개 제어 포함), 256 마이크로스텝', 'Lens driver for camera and security cameras with iris control, 256 micro-steps'],
 '用于摄像机和安防相机的镜头驱动集成光圈控制功能,256细分步进': ['카메라·보안 카메라용 렌즈 드라이버 (조리개 제어 포함), 256 마이크로스텝', 'Lens driver for camera and security cameras with iris control, 256 micro-steps'],
 '电子烟控制电路': ['전자담배 제어 회로', 'E-cigarette control circuit'],
 '电平转换': ['레벨 변환', 'Level translation'],
 '积分抖动49fs 相噪-134.5dBc/Hz': ['적분 지터 49fs, 위상 잡음 -134.5dBc/Hz', 'Integrated jitter 49 fs, phase noise −134.5 dBc/Hz'],
 '窄带SFDR -82dBc@100.3MHz 相位噪声 ≤-105dBc/Hz@1KHz': ['협대역 SFDR -82dBc@100.3MHz, 위상 잡음 ≤-105dBc/Hz@1kHz', 'Narrowband SFDR −82 dBc @100.3 MHz, phase noise ≤−105 dBc/Hz @1 kHz'],
 '编解码器': ['코덱', 'Codec'],
 '获取样片&技术资料': ['샘플·기술자료 요청', 'Samples & documents'],
 '视频驱动器': ['비디오 드라이버', 'Video driver'],
 '过温 短路预警': ['과온·단락 경보', 'Over-temperature / short-circuit alert'],
 '运放': ['연산증폭기', 'Op-amp'],
 '连续': ['연속', 'Continuous'],
 '集成光圈控制功能的摄像机和安防摄像头镜头驱动，256细分步进': ['카메라·보안 카메라용 렌즈 드라이버 (조리개 제어 포함), 256 마이크로스텝', 'Lens driver for camera and security cameras with iris control, 256 micro-steps'],
 '频率合成器': ['주파수 합성기', 'Frequency synthesizer'],
}

# ---------------- 额外：WRN363/XX 单键电源开关（图册外，独立数据手册） ----------------
HEADS['ON 판정 시간 s'] = ['ON 판정 시간 (s)', 'ON hold time (s)']
HEADS['OFF 판정 시간 s'] = ['OFF 판정 시간 (s)', 'OFF hold time (s)']
HEADS['待机电流 nA'] = ['대기 전류 (nA)', 'Standby current (nA)']
SS_H = ['产品型号', '供电范围 V', 'ON 판정 시간 s', 'OFF 판정 시간 s', '待机电流 nA', '芯片封装']
SS_ROWS = [
    ['WRN363/00', '1.45~6', 'Fast', 'Fast', '2', 'SOT23-6L'],
    ['WRN363/11', '1.8~6', '1 s', '1 s', '2', 'SOT23-6L'],
    ['WRN363/33', '1.8~6', '3 s', '3 s', '2', 'SOT23-6L'],
    ['WRN363/55', '1.8~6', '5 s', '5 s', '2', 'SOT23-6L'],
    ['WRN363/13', '1.8~6', '1 s', '3 s', '2', 'SOT23-6L'],
    ['WRN363/35', '1.8~6', '3 s', '5 s', '2', 'SOT23-6L'],
    ['WRN363/57', '1.8~6', '5 s', '7 s', '2', 'SOT23-6L'],
]
cats_out.append({
    'id': 'sswitch', 'line': 'L6', 'sub': 'BISTABLE SWITCH',
    'ko': '단일 키 전원 스위치 IC', 'en': 'Single-Key Power Switch IC',
    'zh': '单键电源开关 IC',
    'dko': '키 하나로 전원을 켜고 끄는 하드웨어 바이스테이블 스위치. 펌웨어 오류와 무관하게 동작하며, 7가지 온/오프 타이밍 옵션을 제공합니다.',
    'den': 'A hardware bistable switch toggled by a single key. Immune to firmware failure, with seven on/off timing options.',
    'dzh': '用一个按键控制开关机的硬件双稳态开关。不受固件异常影响，提供 7 种开/关判定时间。',
    'icon': LINES['L6'][5], 'doc': 'assets/docs/WRN363_XX_Series_Datasheet_V1.5_EN_WITRON.pdf',
    'sheets': [{'h': SS_H, 'lb': ''}]
})
for r in SS_ROWS:
    prods_out.append({'pn': r[0], 'cat': 'sswitch', 'g': 0, 'v': r, 'pkg': r[-1]})

EXPECT = 92 + len(SS_ROWS)
assert len(prods_out) == EXPECT, len(prods_out)
assert len({p['pn'] for p in prods_out}) == EXPECT, '型号重复'
assert len(cats_out) == 23, len(cats_out)

LINES_ZH = {
    'L1': ['通信接口器件', '从 USB 桥接、电平转换、差分总线到以太网 —— 连接系统与系统的接口 IC。'],
    'L2': ['射频识别与无线连接', 'NFC 读写器、Sub-GHz 收发器、低频唤醒接收器。'],
    'L3': ['电源管理与信号链', 'DC-DC 模块、LDO、数据转换器、时钟生成、电池充电管理。'],
    'L4': ['音频信号处理', '数字音频 ADC/DAC、USB 音频接口、D 类功率放大器。'],
    'L5': ['嵌入式处理器', '32 位内核嵌入式 MCU —— 工业控制与仪器仪表的大脑。'],
    'L6': ['驱动与执行器', '显示与马达驱动器，以及通用驱动器件。'],
}

lines_out = [{'id': k, 'ko': v[0], 'en': v[1], 'sub': v[2], 'dko': v[3], 'den': v[4],
              'zh': LINES_ZH[k][0], 'dzh': LINES_ZH[k][1], 'icon': v[5]}
             for k, v in LINES.items()]

DATA = {'LINES': lines_out, 'HEADS': HEADS, 'VALUES': VALUES, 'CATS': cats_out, 'PRODUCTS': prods_out,
        'NEWS': [
            {'d': '2026.12.04', 'tko': '제품', 'ten': 'Product', 'tzh': '产品',
             'ko': 'WITRON 제품 카탈로그 전면 개편 — 23개 제품군 99개 모델',
             'en': 'Full catalogue refresh — 23 product families, 99 models',
             'zh': 'WITRON 产品目录全面改版 —— 23 大产品线、99 款型号'},
            {'d': '2026.11.28', 'tko': '제품', 'ten': 'Product', 'tzh': '产品',
             'ko': 'WRN363/XX 시리즈 출시 — 단일 키 전원 스위치 7종',
             'en': 'WRN363/XX series launched — seven single-key power switches',
             'zh': 'WRN363/XX 系列发布 —— 7 款单键电源开关'},
            {'d': '2026.11.12', 'tko': '기술', 'ten': 'Technology', 'tzh': '技术',
             'ko': 'WRN363/XX, 4kV ESD · 125°C 동작 검증 완료',
             'en': 'WRN363/XX qualified to 4kV ESD and 125°C operation',
             'zh': 'WRN363/XX 完成 4 kV ESD 与 125 °C 工作验证'},
        ]}

js = ('/* WITRON · 产品数据（自动生成，请勿手改）\n'
      '   来源：WITRON_产品图册.html —— 6 条产品线 / 22 个分类 / 92 个型号\n'
      '   重新生成：python scripts/build_data.py */\n'
      'window.DB = ' + json.dumps(DATA, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(OUT, 'w', encoding='utf-8').write(js)

import os
print('OK cats=%d products=%d heads=%d size=%.1fKB' % (
    len(cats_out), len(prods_out), len(HEADS), os.path.getsize(OUT) / 1024))
